// BilaVoice 4.1. C++17, UTF-8. Version 2 speech IR and optional BitNet.cpp tokenizer.
#include "json.hpp"
#include "picosha2.h"
#include <array>
#include <cstdint>
#include <cstring>
#include <fstream>
#include <iostream>
#include <map>
#include <memory>
#include <sstream>
#include <stdexcept>
#include <vector>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
#ifdef BILA_BITNET
#include "llama.h"
#endif

namespace bv {
using json = nlohmann::json;
using std::string;
constexpr auto table_id = "ef9b4539bcb4a669a5a7c530757f45d6adc064b15ac659761e99aa4f737f1ae4";

void require(bool ok, const char* reason) {
    if (!ok) throw std::runtime_error(reason);
}

string read_file(const string& path) {
    std::ifstream in(path, std::ios::binary | std::ios::ate);
    const auto size = in.tellg();
    require(size >= 0 && size <= 32 * 1024 * 1024, "Invalid file or size");
    string bytes(static_cast<size_t>(size), '\0');
    in.seekg(0);
    require(bool(in.read(bytes.data(), size)), "Short file");
    return bytes;
}

struct Row {
    string code, spelling, phone, profile;
    size_t choice;
};

class Registry {
    std::map<string, Row> rows;
    std::map<std::pair<string,string>, std::vector<string>> index;
public:
    explicit Registry(const string& path) {
        const string raw = read_file(path);
        require(picosha2::hash256_hex_string(raw) == table_id, "Wrong B27 table");
        std::istringstream input(raw);
        string line;
        std::getline(input,line);
        while (std::getline(input,line)) {
            std::istringstream fields(line);
            std::array<string,6> f{};
            for (auto& item : f) std::getline(fields,item,'\t');
            Row row{f[0], f[1], f[5], f[4] == "vi_N" ? "vi_N" : "SEA", 0};
            if (!row.phone.empty()) {
                auto& variants = index[{row.profile,row.phone}];
                row.choice = variants.size();
                variants.push_back(row.code);
            }
            rows.emplace(row.code,row);
        }
        require(rows.size()==19440, "Incomplete table");
    }

    json encode(const string& code) const {
        const auto& row = rows.at(code);
        json unit = {{"code",code}};
        if (!row.phone.empty()) unit = {{"profile",row.profile},{"phone",row.phone},{"choice",row.choice}};
        return {{"schema","bila.speech-ir/2"},{"table",table_id},{"kind","cvnss"},{"units",json::array({unit})}};
    }

    json candidates(const string& profile, const string& phone) const {
        json out = json::array();
        const auto it = index.find({profile,phone});
        if (it != index.end()) {
            for (const auto& code : it->second)
                out.push_back({{"code",code},{"cqn",rows.at(code).spelling}});
        }
        return out;
    }

    string restore(const json& ir) const {
        const string kind = ir.at("kind");
        const auto& units = ir.at("units");
        require(ir.size()==4 && ir.at("schema")=="bila.speech-ir/2" && ir.at("table")==table_id &&
                (kind=="cvnss" || kind=="cqn") && units.is_array() && units.size()<=12000, "Unsupported IR");
        string source;
        for (const auto& u : units) {
            if (u.is_string()) source += u.get<string>();
            else if (u.contains("literal")) {
                require(u.size()==1, "Invalid literal");
                source += u.at("literal").get<string>();
            } else {
                string code;
                if (u.contains("phone")) {
                    const auto& group = index.at({u.at("profile").get<string>(),u.at("phone").get<string>()});
                    require(u.at("choice").is_number_unsigned() && u.at("choice") < group.size(), "Invalid choice");
                    code = group.at(u.at("choice").get<size_t>());
                } else {
                    code = u.at("code").get<string>();
                    require(rows.at(code).phone.empty(), "Expected phonemes");
                }
                require(u.size()==(u.contains("phone") ? 3u : 1u)+u.count("original"), "Invalid fields");
                const auto raw = u.value("original",kind=="cvnss"?code:rows.at(code).spelling);
                if (kind=="cvnss") {
                    auto lower = raw;
                    for (auto& ch : lower) if (ch>='A' && ch<='Z') ch=char(ch+32);
                    require(lower==code,"Invalid original code");
                }
                source += raw;
            }
            require(source.size()<=48000, "Oversize source");
        }
        size_t length=0;
        for (unsigned char c : source) if ((c&0xc0)!=0x80) length+=c>=0xf0?2:1;
        require(length<=12000,"Source exceeds UTF-16 length");
        return source;
    }
};

json read_wav(const string& bytes) {
    const auto word = [&](size_t pos) {
        uint32_t value = 0;
        for (unsigned i=0; i<4; ++i)
            value |= uint32_t(static_cast<unsigned char>(bytes.at(pos+i))) << (8*i);
        return value;
    };
    require(bytes.size()>=86 && bytes.compare(0,4,"RIFF")==0 && word(4)==bytes.size()-8 &&
            bytes.compare(8,8,"WAVEfmt ")==0 && word(16)==16 && word(20)==65537 &&
            word(24)==24000 && word(28)==48000 && word(32)==1048578 && bytes.compare(36,4,"data")==0,
            "Expected BilaVoice PCM16 mono WAV");
    const size_t pcm = word(40);
    require(pcm>0 && pcm%2==0 && pcm<=bytes.size()-84 && bytes.compare(44+pcm,4,"bvIR")==0,
            "Missing bvIR");
    const size_t size = word(48+pcm);
    require(size>32 && size<=(1u<<21)+32 && 52+pcm+size+size%2==bytes.size() &&
            (size%2==0 || bytes.back()==0), "Invalid bvIR length");
    const size_t end = 52+pcm+size-32;
    std::array<unsigned char,32> digest{};
    picosha2::hash256(bytes.begin(),bytes.begin()+end,digest);
    require(std::memcmp(bytes.data()+end,digest.data(),digest.size())==0, "Corrupt WAV");
    return json::parse(bytes.begin()+52+pcm,bytes.begin()+end,
        [](int depth, json::parse_event_t, json&){require(depth<=4,"Excessive nesting");return true;});
}

#ifdef BILA_BITNET
json tokenize(const string& path, const string& source) {
    auto params = llama_model_default_params();
    params.vocab_only = true;
    params.n_gpu_layers = 0;
    auto model = std::unique_ptr<llama_model, decltype(&llama_model_free)>(
        llama_model_load_from_file(path.c_str(),params),llama_model_free);
    require(bool(model),"Cannot load GGUF vocabulary");
    const auto* vocab = llama_model_get_vocab(model.get());
    std::vector<llama_token> tokens(source.size()+16);
    const int32_t count = llama_tokenize(vocab,source.data(),static_cast<int32_t>(source.size()),
                                         tokens.data(),static_cast<int32_t>(tokens.size()),true,false);
    require(count>=0,"GGUF tokenization failed");
    tokens.resize(count);
    return tokens;
}
#endif
} // namespace bv

int main(int argc, char** argv) {
#ifdef _WIN32
    _setmode(_fileno(stdout),_O_BINARY);
#endif
    try {
        bv::require(argc>=4,"bilavoice TABLE g2p CODE | p2g PROFILE PHONE | restore WAV | tokens WAV MODEL.gguf");
        const bv::Registry registry(argv[1]);
        const std::string action(argv[2]);
        if (action=="g2p" && argc==4) std::cout<<registry.encode(argv[3]).dump()<<'\n';
        else if (action=="p2g" && argc==5) std::cout<<registry.candidates(argv[3],argv[4]).dump()<<'\n';
        else if (action=="restore" && argc==4) {
            const auto source=registry.restore(bv::read_wav(bv::read_file(argv[3])));
            std::cout.write(source.data(),static_cast<std::streamsize>(source.size()));
        }
#ifdef BILA_BITNET
        else if (action=="tokens" && argc==5) {
            const auto source=registry.restore(bv::read_wav(bv::read_file(argv[3])));
            std::cout<<bv::tokenize(argv[4],source).dump()<<'\n';
        }
#endif
        else throw std::runtime_error("Unsupported operation or argument count");
        return std::cout ? 0 : 1;
    } catch (const std::exception& error) {
        std::cerr<<error.what()<<'\n';
        return 2;
    }
}
