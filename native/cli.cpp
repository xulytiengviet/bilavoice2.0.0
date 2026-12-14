#include "bila_ir.h"
#include <iostream>
#include <iterator>
#include <string>
#include <array>
int main(int argc,char** argv){
 if(argc!=2)return 2;
 std::string s((std::istreambuf_iterator<char>(std::cin)),{}),cmd=argv[1];
 if(cmd=="pack-cqn"||cmd=="pack-cvnss"){std::array<char,1798> o{};int n=bv_pack(reinterpret_cast<const uint8_t*>(s.data()),s.size(),cmd=="pack-cvnss",o.data(),o.size());if(n<0)return 1;std::cout.write(o.data(),n);}
 else if(cmd=="unpack"){std::array<uint8_t,896> o{};int kind;int n=bv_unpack(s.data(),s.size(),o.data(),o.size(),&kind);if(n<0)return 1;std::cout.write(reinterpret_cast<char*>(o.data()),n);}else return 2;return std::cout?0:1;
}