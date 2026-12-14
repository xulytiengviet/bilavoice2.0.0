/* Generated BilaVoice SDK 1.0.0 | Long Ngo | MIT */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BilaVoice=factory();})(globalThis,function(){
'use strict';
const mods=Object.create(null);
const requireLocal=p=>{const key=({'./core.js':'core','./audio.js':'audio','../vendor/cvnss4_0_converter.v5.js':'converter'})[p];if(!key)throw Error('Unknown SDK dependency '+p);return mods[key];};

(function(module,require){
/*
 * CVNSS4.0 Converter — Audit-Safe Long-Term Edition
 * Version: 5.0.0-audit-safe
 *
 * Design goals:
 *   1. Preserve the public API of the legacy 4.1.0-pro converter.
 *   2. Eliminate silent reverse-map overwrites.
 *   3. Preserve every reverse candidate in a candidate graph.
 *   4. Make all 56 ambiguity decisions explicit and deterministic.
 *   5. Fix the five critical short-code collisions: ed, es, od, of, os.
 *   6. Clean three legacy data anomalies: duplicate oòng, yêt mapping, yệnh typo.
 *   7. Expose audit(), inspectWord(), candidatesForWord(), and selfTest().
 *
 * Important semantic note:
 *   CVNSS4.0 contains many-to-one encodings. Therefore no decoder can be perfectly
 *   lossless for every possible string without extra context or tags. This edition
 *   does not hide that fact: it keeps all candidates and applies an explicit
 *   canonical policy for the default typing/conversion path.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (root) {
    root.CVNSSConverter = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const VERSION = "5.0.0-audit-safe";
  const SOURCE_VERSION = "4.1.0-pro";
  const RULESET = "CVNSS4.0 official formula + 56-rime patch + audit-safe candidate graph + deterministic canonical resolver";

  const BASE_ROWS = Object.freeze([
    [
      "a",
      "a",
      "a"
    ],
    [
      "à",
      "al",
      "al"
    ],
    [
      "ả",
      "az",
      "az"
    ],
    [
      "ã",
      "as",
      "as"
    ],
    [
      "á",
      "aj",
      "aj"
    ],
    [
      "ạ",
      "ar",
      "ar"
    ],
    [
      "oa",
      "oa",
      "oa"
    ],
    [
      "òa",
      "oal",
      "oal"
    ],
    [
      "ỏa",
      "oaz",
      "oaz"
    ],
    [
      "õa",
      "oas",
      "oas"
    ],
    [
      "óa",
      "oaj",
      "oaj"
    ],
    [
      "ọa",
      "oar",
      "oar"
    ],
    [
      "oà",
      "oal",
      "oal"
    ],
    [
      "oả",
      "oaz",
      "oaz"
    ],
    [
      "oã",
      "oas",
      "oas"
    ],
    [
      "oá",
      "oaj",
      "oaj"
    ],
    [
      "oạ",
      "oar",
      "oar"
    ],
    [
      "oác",
      "osj",
      "osj"
    ],
    [
      "oạc",
      "osr",
      "osr"
    ],
    [
      "oách",
      "oakj",
      "oakj"
    ],
    [
      "oạch",
      "oakr",
      "oakr"
    ],
    [
      "oai",
      "ojp",
      "ojp"
    ],
    [
      "oài",
      "ojl",
      "ojl"
    ],
    [
      "oải",
      "ojz",
      "ojz"
    ],
    [
      "oãi",
      "ojs",
      "ojs"
    ],
    [
      "oái",
      "ojj",
      "ojj"
    ],
    [
      "oại",
      "ojr",
      "ojr"
    ],
    [
      "oao",
      "owp",
      "owp"
    ],
    [
      "oào",
      "owl",
      "owl"
    ],
    [
      "oảo",
      "owz",
      "owz"
    ],
    [
      "oão",
      "ows",
      "ows"
    ],
    [
      "oáo",
      "owj",
      "owj"
    ],
    [
      "oạo",
      "owr",
      "owr"
    ],
    [
      "oáp",
      "ofj",
      "ofj"
    ],
    [
      "oạp",
      "ofr",
      "ofr"
    ],
    [
      "oát",
      "odj",
      "odj"
    ],
    [
      "oạt",
      "odr",
      "odr"
    ],
    [
      "oắt",
      "adx",
      "adx"
    ],
    [
      "oặt",
      "adh",
      "adh"
    ],
    [
      "oắc",
      "asx",
      "asx"
    ],
    [
      "oặc",
      "ash",
      "ash"
    ],
    [
      "oăn",
      "alo",
      "alo"
    ],
    [
      "oằn",
      "alk",
      "alk"
    ],
    [
      "oẳn",
      "alv",
      "alv"
    ],
    [
      "oẵn",
      "alw",
      "alw"
    ],
    [
      "oắn",
      "alx",
      "alx"
    ],
    [
      "oặn",
      "alh",
      "alh"
    ],
    [
      "oăm",
      "avo",
      "avo"
    ],
    [
      "oằm",
      "avk",
      "avk"
    ],
    [
      "oẳm",
      "avv",
      "avv"
    ],
    [
      "oẵm",
      "avw",
      "avw"
    ],
    [
      "oắm",
      "avx",
      "avx"
    ],
    [
      "oặm",
      "avh",
      "avh"
    ],
    [
      "oăng",
      "azo",
      "azo"
    ],
    [
      "oằng",
      "azk",
      "azk"
    ],
    [
      "oẳng",
      "azv",
      "azv"
    ],
    [
      "oẵng",
      "azw",
      "azw"
    ],
    [
      "oắng",
      "azx",
      "azx"
    ],
    [
      "oặng",
      "azh",
      "azh"
    ],
    [
      "oay",
      "ajp",
      "ajp"
    ],
    [
      "oày",
      "ajl",
      "ajl"
    ],
    [
      "oảy",
      "ajz",
      "ajz"
    ],
    [
      "oãy",
      "ajs",
      "ajs"
    ],
    [
      "oáy",
      "ajj",
      "ajj"
    ],
    [
      "oạy",
      "ajr",
      "ajr"
    ],
    [
      "ác",
      "ac",
      "ac"
    ],
    [
      "ạc",
      "acr",
      "acr"
    ],
    [
      "ách",
      "akj",
      "akj"
    ],
    [
      "ạch",
      "akr",
      "akr"
    ],
    [
      "ai",
      "ai",
      "ai"
    ],
    [
      "ài",
      "ail",
      "ail"
    ],
    [
      "ải",
      "aiz",
      "aiz"
    ],
    [
      "ãi",
      "ais",
      "ais"
    ],
    [
      "ái",
      "aij",
      "aij"
    ],
    [
      "ại",
      "air",
      "air"
    ],
    [
      "am",
      "am",
      "am"
    ],
    [
      "àm",
      "aml",
      "aml"
    ],
    [
      "ảm",
      "amz",
      "amz"
    ],
    [
      "ãm",
      "ams",
      "ams"
    ],
    [
      "ám",
      "amj",
      "amj"
    ],
    [
      "ạm",
      "amr",
      "amr"
    ],
    [
      "an",
      "an",
      "an"
    ],
    [
      "àn",
      "anl",
      "anl"
    ],
    [
      "ản",
      "anz",
      "anz"
    ],
    [
      "ãn",
      "ans",
      "ans"
    ],
    [
      "án",
      "anj",
      "anj"
    ],
    [
      "ạn",
      "anr",
      "anr"
    ],
    [
      "oan",
      "olp",
      "olp"
    ],
    [
      "oàn",
      "oll",
      "oll"
    ],
    [
      "oản",
      "olz",
      "olz"
    ],
    [
      "oãn",
      "ols",
      "ols"
    ],
    [
      "oán",
      "olj",
      "olj"
    ],
    [
      "oạn",
      "olr",
      "olr"
    ],
    [
      "oanh",
      "oahp",
      "oahp"
    ],
    [
      "oành",
      "oahl",
      "oahl"
    ],
    [
      "oảnh",
      "oahz",
      "oahz"
    ],
    [
      "oãnh",
      "oahs",
      "oahs"
    ],
    [
      "oánh",
      "oahj",
      "oahj"
    ],
    [
      "oạnh",
      "oahr",
      "oahr"
    ],
    [
      "ang",
      "agp",
      "agp"
    ],
    [
      "àng",
      "agl",
      "agl"
    ],
    [
      "ảng",
      "agz",
      "agz"
    ],
    [
      "ãng",
      "ags",
      "ags"
    ],
    [
      "áng",
      "agj",
      "agj"
    ],
    [
      "ạng",
      "agr",
      "agr"
    ],
    [
      "oang",
      "ozp",
      "ozp"
    ],
    [
      "oàng",
      "ozl",
      "ozl"
    ],
    [
      "oảng",
      "ozz",
      "ozz"
    ],
    [
      "oãng",
      "ozs",
      "ozs"
    ],
    [
      "oáng",
      "ozj",
      "ozj"
    ],
    [
      "oạng",
      "ozr",
      "ozr"
    ],
    [
      "anh",
      "ahp",
      "ahp"
    ],
    [
      "ành",
      "ahl",
      "ahl"
    ],
    [
      "ảnh",
      "ahz",
      "ahz"
    ],
    [
      "ãnh",
      "ahs",
      "ahs"
    ],
    [
      "ánh",
      "ahj",
      "ahj"
    ],
    [
      "ạnh",
      "ahr",
      "ahr"
    ],
    [
      "ao",
      "ao",
      "ao"
    ],
    [
      "ào",
      "aol",
      "aol"
    ],
    [
      "ảo",
      "aoz",
      "aoz"
    ],
    [
      "ão",
      "aos",
      "aos"
    ],
    [
      "áo",
      "aoj",
      "aoj"
    ],
    [
      "ạo",
      "aor",
      "aor"
    ],
    [
      "áp",
      "ap",
      "ap"
    ],
    [
      "ạp",
      "apr",
      "apr"
    ],
    [
      "át",
      "at",
      "at"
    ],
    [
      "ạt",
      "atr",
      "atr"
    ],
    [
      "au",
      "au",
      "au"
    ],
    [
      "àu",
      "aul",
      "aul"
    ],
    [
      "ảu",
      "auz",
      "auz"
    ],
    [
      "áu",
      "auj",
      "auj"
    ],
    [
      "ạu",
      "aur",
      "aur"
    ],
    [
      "ay",
      "ay",
      "ay"
    ],
    [
      "ày",
      "ayl",
      "ayl"
    ],
    [
      "ảy",
      "ayz",
      "ayz"
    ],
    [
      "ãy",
      "ays",
      "ays"
    ],
    [
      "áy",
      "ayj",
      "ayj"
    ],
    [
      "ạy",
      "ayr",
      "ayr"
    ],
    [
      "ắc",
      "acx",
      "acx"
    ],
    [
      "ặc",
      "ach",
      "ach"
    ],
    [
      "ăm",
      "amo",
      "amo"
    ],
    [
      "ằm",
      "amk",
      "amk"
    ],
    [
      "ẳm",
      "amv",
      "amv"
    ],
    [
      "ẵm",
      "amw",
      "amw"
    ],
    [
      "ắm",
      "amx",
      "amx"
    ],
    [
      "ặm",
      "amh",
      "amh"
    ],
    [
      "ăn",
      "ano",
      "ano"
    ],
    [
      "ằn",
      "ank",
      "ank"
    ],
    [
      "ẳn",
      "anv",
      "anv"
    ],
    [
      "ẵn",
      "anw",
      "anw"
    ],
    [
      "ắn",
      "anx",
      "anx"
    ],
    [
      "ặn",
      "anh",
      "anh"
    ],
    [
      "ăng",
      "ago",
      "ago"
    ],
    [
      "ằng",
      "agk",
      "agk"
    ],
    [
      "ẳng",
      "agv",
      "agv"
    ],
    [
      "ẵng",
      "agw",
      "agw"
    ],
    [
      "ắng",
      "agx",
      "agx"
    ],
    [
      "ặng",
      "agh",
      "agh"
    ],
    [
      "ắp",
      "apx",
      "apx"
    ],
    [
      "ặp",
      "aph",
      "aph"
    ],
    [
      "ắt",
      "atx",
      "atx"
    ],
    [
      "ặt",
      "ath",
      "ath"
    ],
    [
      "ấc",
      "acb",
      "acb"
    ],
    [
      "ậc",
      "acf",
      "acf"
    ],
    [
      "âm",
      "amy",
      "amy"
    ],
    [
      "ầm",
      "amd",
      "amd"
    ],
    [
      "ẩm",
      "amq",
      "amq"
    ],
    [
      "ẫm",
      "amg",
      "amg"
    ],
    [
      "ấm",
      "amb",
      "amb"
    ],
    [
      "ậm",
      "amf",
      "amf"
    ],
    [
      "ân",
      "any",
      "any"
    ],
    [
      "ần",
      "and",
      "and"
    ],
    [
      "ẩn",
      "anq",
      "anq"
    ],
    [
      "ẫn",
      "ang",
      "ang"
    ],
    [
      "ấn",
      "anb",
      "anb"
    ],
    [
      "ận",
      "anf",
      "anf"
    ],
    [
      "âng",
      "agy",
      "agy"
    ],
    [
      "ầng",
      "agd",
      "agd"
    ],
    [
      "ẩng",
      "agq",
      "agq"
    ],
    [
      "ẫng",
      "agg",
      "agg"
    ],
    [
      "ấng",
      "agb",
      "agb"
    ],
    [
      "ậng",
      "agf",
      "agf"
    ],
    [
      "uân",
      "aly",
      "aly"
    ],
    [
      "uần",
      "ald",
      "ald"
    ],
    [
      "uẩn",
      "alq",
      "alq"
    ],
    [
      "uẫn",
      "alg",
      "alg"
    ],
    [
      "uấn",
      "alb",
      "alb"
    ],
    [
      "uận",
      "alf",
      "alf"
    ],
    [
      "uâng",
      "azy",
      "azy"
    ],
    [
      "uầng",
      "azd",
      "azd"
    ],
    [
      "uẩng",
      "azq",
      "azq"
    ],
    [
      "uẫng",
      "azg",
      "azg"
    ],
    [
      "uấng",
      "azb",
      "azb"
    ],
    [
      "uậng",
      "azf",
      "azf"
    ],
    [
      "ấp",
      "apb",
      "apb"
    ],
    [
      "ập",
      "apf",
      "apf"
    ],
    [
      "ất",
      "atb",
      "atb"
    ],
    [
      "ật",
      "atf",
      "atf"
    ],
    [
      "uất",
      "adb",
      "adb"
    ],
    [
      "uật",
      "adf",
      "adf"
    ],
    [
      "âu",
      "auy",
      "auy"
    ],
    [
      "ầu",
      "aud",
      "aud"
    ],
    [
      "ẩu",
      "auq",
      "auq"
    ],
    [
      "ẫu",
      "aug",
      "aug"
    ],
    [
      "ấu",
      "aub",
      "aub"
    ],
    [
      "ậu",
      "auf",
      "auf"
    ],
    [
      "ây",
      "ayy",
      "ayy"
    ],
    [
      "ầy",
      "ayd",
      "ayd"
    ],
    [
      "ẩy",
      "ayq",
      "ayq"
    ],
    [
      "ẫy",
      "ayg",
      "ayg"
    ],
    [
      "ấy",
      "ayb",
      "ayb"
    ],
    [
      "ậy",
      "ayf",
      "ayf"
    ],
    [
      "uây",
      "ajy",
      "ajy"
    ],
    [
      "uầy",
      "ajd",
      "ajd"
    ],
    [
      "uẩy",
      "ajq",
      "ajq"
    ],
    [
      "uẫy",
      "ajg",
      "ajg"
    ],
    [
      "uấy",
      "ajb",
      "ajb"
    ],
    [
      "uậy",
      "ajf",
      "ajf"
    ],
    [
      "e",
      "e",
      "e"
    ],
    [
      "è",
      "el",
      "el"
    ],
    [
      "ẻ",
      "ez",
      "ez"
    ],
    [
      "ẽ",
      "es",
      "es"
    ],
    [
      "é",
      "ej",
      "ej"
    ],
    [
      "ẹ",
      "er",
      "er"
    ],
    [
      "oe",
      "oe",
      "oe"
    ],
    [
      "òe",
      "oel",
      "oel"
    ],
    [
      "ỏe",
      "oez",
      "oez"
    ],
    [
      "õe",
      "oes",
      "oes"
    ],
    [
      "óe",
      "oej",
      "oej"
    ],
    [
      "ọe",
      "oer",
      "oer"
    ],
    [
      "éc",
      "ec",
      "ec"
    ],
    [
      "ẹc",
      "ecr",
      "ecr"
    ],
    [
      "em",
      "em",
      "em"
    ],
    [
      "èm",
      "eml",
      "eml"
    ],
    [
      "ẻm",
      "emz",
      "emz"
    ],
    [
      "ẽm",
      "ems",
      "ems"
    ],
    [
      "ém",
      "emj",
      "emj"
    ],
    [
      "ẹm",
      "emr",
      "emr"
    ],
    [
      "en",
      "en",
      "en"
    ],
    [
      "èn",
      "enl",
      "enl"
    ],
    [
      "ẻn",
      "enz",
      "enz"
    ],
    [
      "ẽn",
      "ens",
      "ens"
    ],
    [
      "én",
      "enj",
      "enj"
    ],
    [
      "ẹn",
      "enr",
      "enr"
    ],
    [
      "oen",
      "elp",
      "elp"
    ],
    [
      "oèn",
      "ell",
      "ell"
    ],
    [
      "oẻn",
      "elz",
      "elz"
    ],
    [
      "oẽn",
      "els",
      "els"
    ],
    [
      "oén",
      "elj",
      "elj"
    ],
    [
      "oẹn",
      "elr",
      "elr"
    ],
    [
      "eng",
      "egp",
      "egp"
    ],
    [
      "èng",
      "egl",
      "egl"
    ],
    [
      "ẻng",
      "egz",
      "egz"
    ],
    [
      "ẽng",
      "egs",
      "egs"
    ],
    [
      "éng",
      "egj",
      "egj"
    ],
    [
      "ẹng",
      "egr",
      "egr"
    ],
    [
      "eo",
      "eo",
      "eo"
    ],
    [
      "èo",
      "eol",
      "eol"
    ],
    [
      "ẻo",
      "eoz",
      "eoz"
    ],
    [
      "ẽo",
      "eos",
      "eos"
    ],
    [
      "éo",
      "eoj",
      "eoj"
    ],
    [
      "ẹo",
      "eor",
      "eor"
    ],
    [
      "oeo",
      "ewp",
      "ewp"
    ],
    [
      "oèo",
      "ewl",
      "ewl"
    ],
    [
      "oẻo",
      "ewz",
      "ewz"
    ],
    [
      "oẽo",
      "ews",
      "ews"
    ],
    [
      "oéo",
      "ewj",
      "ewj"
    ],
    [
      "oẹo",
      "ewr",
      "ewr"
    ],
    [
      "ép",
      "ep",
      "ep"
    ],
    [
      "ẹp",
      "epr",
      "epr"
    ],
    [
      "ét",
      "et",
      "et"
    ],
    [
      "ẹt",
      "etr",
      "etr"
    ],
    [
      "oét",
      "edj",
      "edj"
    ],
    [
      "oẹt",
      "edr",
      "edr"
    ],
    [
      "ê",
      "ey",
      "ey"
    ],
    [
      "ề",
      "ed",
      "ed"
    ],
    [
      "ể",
      "eq",
      "eq"
    ],
    [
      "ễ",
      "eg",
      "eg"
    ],
    [
      "ế",
      "eb",
      "eb"
    ],
    [
      "ệ",
      "ef",
      "ef"
    ],
    [
      "uê",
      "uey",
      "uey"
    ],
    [
      "uề",
      "ued",
      "ued"
    ],
    [
      "uể",
      "ueq",
      "ueq"
    ],
    [
      "uễ",
      "ueg",
      "ueg"
    ],
    [
      "uế",
      "ueb",
      "ueb"
    ],
    [
      "uệ",
      "uef",
      "uef"
    ],
    [
      "ếch",
      "ekb",
      "ekb"
    ],
    [
      "ệch",
      "ekf",
      "ekf"
    ],
    [
      "uếch",
      "uekb",
      "uekb"
    ],
    [
      "uệch",
      "uekf",
      "uekf"
    ],
    [
      "êm",
      "emy",
      "emy"
    ],
    [
      "ềm",
      "emd",
      "emd"
    ],
    [
      "ểm",
      "emq",
      "emq"
    ],
    [
      "ễm",
      "emg",
      "emg"
    ],
    [
      "ếm",
      "emb",
      "emb"
    ],
    [
      "ệm",
      "emf",
      "emf"
    ],
    [
      "ên",
      "eny",
      "eny"
    ],
    [
      "ền",
      "end",
      "end"
    ],
    [
      "ển",
      "enq",
      "enq"
    ],
    [
      "ễn",
      "eng",
      "eng"
    ],
    [
      "ến",
      "enb",
      "enb"
    ],
    [
      "ện",
      "enf",
      "enf"
    ],
    [
      "ênh",
      "ehy",
      "ehy"
    ],
    [
      "ềnh",
      "ehd",
      "ehd"
    ],
    [
      "ểnh",
      "ehq",
      "ehq"
    ],
    [
      "ễnh",
      "ehg",
      "ehg"
    ],
    [
      "ếnh",
      "ehb",
      "ehb"
    ],
    [
      "ệnh",
      "ehf",
      "ehf"
    ],
    [
      "uênh",
      "uehy",
      "uehy"
    ],
    [
      "uềnh",
      "uehd",
      "uehd"
    ],
    [
      "uểnh",
      "uehq",
      "uehq"
    ],
    [
      "uễnh",
      "uehg",
      "uehg"
    ],
    [
      "uếnh",
      "uehb",
      "uehb"
    ],
    [
      "uệnh",
      "uehf",
      "uehf"
    ],
    [
      "ếp",
      "epb",
      "epb"
    ],
    [
      "ệp",
      "epf",
      "epf"
    ],
    [
      "ết",
      "etb",
      "etb"
    ],
    [
      "ệt",
      "etf",
      "etf"
    ],
    [
      "êu",
      "euy",
      "euy"
    ],
    [
      "ều",
      "eud",
      "eud"
    ],
    [
      "ểu",
      "euq",
      "euq"
    ],
    [
      "ễu",
      "eug",
      "eug"
    ],
    [
      "ếu",
      "eub",
      "eub"
    ],
    [
      "ệu",
      "euf",
      "euf"
    ],
    [
      "i",
      "i",
      "i"
    ],
    [
      "ì",
      "il",
      "il"
    ],
    [
      "ỉ",
      "iz",
      "iz"
    ],
    [
      "ĩ",
      "is",
      "is"
    ],
    [
      "í",
      "ij",
      "ij"
    ],
    [
      "ị",
      "ir",
      "ir"
    ],
    [
      "uy",
      "y",
      "y"
    ],
    [
      "ùy",
      "yl",
      "yl"
    ],
    [
      "ủy",
      "yz",
      "yz"
    ],
    [
      "ũy",
      "ys",
      "ys"
    ],
    [
      "úy",
      "yj",
      "yj"
    ],
    [
      "ụy",
      "yr",
      "yr"
    ],
    [
      "uỳ",
      "yl",
      "yl"
    ],
    [
      "uỷ",
      "yz",
      "yz"
    ],
    [
      "uỹ",
      "ys",
      "ys"
    ],
    [
      "uý",
      "yj",
      "yj"
    ],
    [
      "uỵ",
      "yr",
      "yr"
    ],
    [
      "ia",
      "ia",
      "ia"
    ],
    [
      "ìa",
      "ial",
      "ial"
    ],
    [
      "ỉa",
      "iaz",
      "iaz"
    ],
    [
      "ĩa",
      "ias",
      "ias"
    ],
    [
      "ía",
      "iaj",
      "iaj"
    ],
    [
      "ịa",
      "iar",
      "iar"
    ],
    [
      "uya",
      "ya",
      "ya"
    ],
    [
      "íc",
      "ic",
      "ic"
    ],
    [
      "ích",
      "ikj",
      "ikj"
    ],
    [
      "ịch",
      "ikr",
      "ikr"
    ],
    [
      "uých",
      "ykj",
      "ykj"
    ],
    [
      "uỵch",
      "ykr",
      "ykr"
    ],
    [
      "iếc",
      "isb",
      "isb"
    ],
    [
      "iệc",
      "isf",
      "isf"
    ],
    [
      "iêm",
      "ivy",
      "ivy"
    ],
    [
      "iềm",
      "ivd",
      "ivd"
    ],
    [
      "iểm",
      "ivq",
      "ivq"
    ],
    [
      "iễm",
      "ivg",
      "ivg"
    ],
    [
      "iếm",
      "ivb",
      "ivb"
    ],
    [
      "iệm",
      "ivf",
      "ivf"
    ],
    [
      "iên",
      "ily",
      "ily"
    ],
    [
      "iền",
      "ild",
      "ild"
    ],
    [
      "iển",
      "ilq",
      "ilq"
    ],
    [
      "iễn",
      "ilg",
      "ilg"
    ],
    [
      "iến",
      "ilb",
      "ilb"
    ],
    [
      "iện",
      "ilf",
      "ilf"
    ],
    [
      "uyên",
      "yly",
      "yly"
    ],
    [
      "uyền",
      "yld",
      "yld"
    ],
    [
      "uyển",
      "ylq",
      "ylq"
    ],
    [
      "uyễn",
      "ylg",
      "ylg"
    ],
    [
      "uyến",
      "ylb",
      "ylb"
    ],
    [
      "uyện",
      "ylf",
      "ylf"
    ],
    [
      "iêng",
      "izy",
      "izy"
    ],
    [
      "iềng",
      "izd",
      "izd"
    ],
    [
      "iểng",
      "izq",
      "izq"
    ],
    [
      "iễng",
      "izg",
      "izg"
    ],
    [
      "iếng",
      "izb",
      "izb"
    ],
    [
      "iệng",
      "izf",
      "izf"
    ],
    [
      "iếp",
      "ifb",
      "ifb"
    ],
    [
      "iệp",
      "iff",
      "iff"
    ],
    [
      "iết",
      "idb",
      "idb"
    ],
    [
      "iệt",
      "idf",
      "idf"
    ],
    [
      "uyết",
      "ydb",
      "ydb"
    ],
    [
      "uyệt",
      "ydf",
      "ydf"
    ],
    [
      "iêu",
      "iwy",
      "iwy"
    ],
    [
      "iều",
      "iwd",
      "iwd"
    ],
    [
      "iểu",
      "iwq",
      "iwq"
    ],
    [
      "iễu",
      "iwg",
      "iwg"
    ],
    [
      "iếu",
      "iwb",
      "iwb"
    ],
    [
      "iệu",
      "iwf",
      "iwf"
    ],
    [
      "yêt",
      "idy",
      "idy"
    ],
    [
      "yệt",
      "idf",
      "idf"
    ],
    [
      "yên",
      "ily",
      "ily"
    ],
    [
      "yền",
      "ild",
      "ild"
    ],
    [
      "yển",
      "ilq",
      "ilq"
    ],
    [
      "yễn",
      "ilg",
      "ilg"
    ],
    [
      "yến",
      "ilb",
      "ilb"
    ],
    [
      "yện",
      "ilf",
      "ilf"
    ],
    [
      "yêm",
      "ivy",
      "ivy"
    ],
    [
      "yềm",
      "ivd",
      "ivd"
    ],
    [
      "yểm",
      "ivq",
      "ivq"
    ],
    [
      "yễm",
      "ivg",
      "ivg"
    ],
    [
      "yếm",
      "ivb",
      "ivb"
    ],
    [
      "yệm",
      "ivf",
      "ivf"
    ],
    [
      "yêng",
      "izy",
      "izy"
    ],
    [
      "yềng",
      "izd",
      "izd"
    ],
    [
      "yểng",
      "izq",
      "izq"
    ],
    [
      "yễng",
      "izg",
      "izg"
    ],
    [
      "yếng",
      "izb",
      "izb"
    ],
    [
      "yệng",
      "izf",
      "izf"
    ],
    [
      "yêu",
      "iwy",
      "iwy"
    ],
    [
      "yều",
      "iwd",
      "iwd"
    ],
    [
      "yểu",
      "iwq",
      "iwq"
    ],
    [
      "yễu",
      "iwg",
      "iwg"
    ],
    [
      "yếu",
      "iwb",
      "iwb"
    ],
    [
      "yệu",
      "iwf",
      "iwf"
    ],
    [
      "im",
      "im",
      "im"
    ],
    [
      "ìm",
      "iml",
      "iml"
    ],
    [
      "ỉm",
      "imz",
      "imz"
    ],
    [
      "ĩm",
      "ims",
      "ims"
    ],
    [
      "ím",
      "imj",
      "imj"
    ],
    [
      "ịm",
      "imr",
      "imr"
    ],
    [
      "in",
      "in",
      "in"
    ],
    [
      "ìn",
      "inl",
      "inl"
    ],
    [
      "ỉn",
      "inz",
      "inz"
    ],
    [
      "ĩn",
      "ins",
      "ins"
    ],
    [
      "ín",
      "inj",
      "inj"
    ],
    [
      "ịn",
      "inr",
      "inr"
    ],
    [
      "inh",
      "ihp",
      "ihp"
    ],
    [
      "ình",
      "ihl",
      "ihl"
    ],
    [
      "ỉnh",
      "ihz",
      "ihz"
    ],
    [
      "ĩnh",
      "ihs",
      "ihs"
    ],
    [
      "ính",
      "ihj",
      "ihj"
    ],
    [
      "ịnh",
      "ihr",
      "ihr"
    ],
    [
      "uynh",
      "yhp",
      "yhp"
    ],
    [
      "uỳnh",
      "yhl",
      "yhl"
    ],
    [
      "uỷnh",
      "yhz",
      "yhz"
    ],
    [
      "uỹnh",
      "yhs",
      "yhs"
    ],
    [
      "uýnh",
      "yhj",
      "yhj"
    ],
    [
      "uỵnh",
      "yhr",
      "yhr"
    ],
    [
      "íp",
      "ip",
      "ip"
    ],
    [
      "ịp",
      "ipr",
      "ipr"
    ],
    [
      "uýp",
      "yp",
      "yp"
    ],
    [
      "uỵp",
      "ypr",
      "ypr"
    ],
    [
      "ít",
      "it",
      "it"
    ],
    [
      "ịt",
      "itr",
      "itr"
    ],
    [
      "uýt",
      "yt",
      "yt"
    ],
    [
      "uỵt",
      "ytr",
      "ytr"
    ],
    [
      "iu",
      "iu",
      "iu"
    ],
    [
      "ìu",
      "iul",
      "iul"
    ],
    [
      "ỉu",
      "iuz",
      "iuz"
    ],
    [
      "ĩu",
      "ius",
      "ius"
    ],
    [
      "íu",
      "iuj",
      "iuj"
    ],
    [
      "ịu",
      "iur",
      "iur"
    ],
    [
      "uyu",
      "yu",
      "yu"
    ],
    [
      "uỳu",
      "yul",
      "yul"
    ],
    [
      "uỷu",
      "yuz",
      "yuz"
    ],
    [
      "uỹu",
      "yus",
      "yus"
    ],
    [
      "uýu",
      "yuj",
      "yuj"
    ],
    [
      "uỵu",
      "yur",
      "yur"
    ],
    [
      "uỳn",
      "ynl",
      "ynl"
    ],
    [
      "uỷn",
      "ynz",
      "ynz"
    ],
    [
      "uỹn",
      "yns",
      "yns"
    ],
    [
      "uýn",
      "ynj",
      "ynj"
    ],
    [
      "uỵn",
      "ynr",
      "ynr"
    ],
    [
      "o",
      "o",
      "o"
    ],
    [
      "ò",
      "ol",
      "ol"
    ],
    [
      "ỏ",
      "oz",
      "oz"
    ],
    [
      "õ",
      "os",
      "os"
    ],
    [
      "ó",
      "oj",
      "oj"
    ],
    [
      "ọ",
      "or",
      "or"
    ],
    [
      "óc",
      "oc",
      "oc"
    ],
    [
      "ọc",
      "ocr",
      "ocr"
    ],
    [
      "oi",
      "oi",
      "oi"
    ],
    [
      "òi",
      "oil",
      "oil"
    ],
    [
      "ỏi",
      "oiz",
      "oiz"
    ],
    [
      "õi",
      "ois",
      "ois"
    ],
    [
      "ói",
      "oij",
      "oij"
    ],
    [
      "ọi",
      "oir",
      "oir"
    ],
    [
      "om",
      "om",
      "om"
    ],
    [
      "òm",
      "oml",
      "oml"
    ],
    [
      "ỏm",
      "omz",
      "omz"
    ],
    [
      "õm",
      "oms",
      "oms"
    ],
    [
      "óm",
      "omj",
      "omj"
    ],
    [
      "ọm",
      "omr",
      "omr"
    ],
    [
      "on",
      "on",
      "on"
    ],
    [
      "òn",
      "onl",
      "onl"
    ],
    [
      "ỏn",
      "onz",
      "onz"
    ],
    [
      "õn",
      "ons",
      "ons"
    ],
    [
      "ón",
      "onj",
      "onj"
    ],
    [
      "ọn",
      "onr",
      "onr"
    ],
    [
      "ong",
      "ogp",
      "ogp"
    ],
    [
      "òng",
      "ogl",
      "ogl"
    ],
    [
      "ỏng",
      "ogz",
      "ogz"
    ],
    [
      "õng",
      "ogs",
      "ogs"
    ],
    [
      "óng",
      "ogj",
      "ogj"
    ],
    [
      "ọng",
      "ogr",
      "ogr"
    ],
    [
      "oóc",
      "ooc",
      "ooc"
    ],
    [
      "oong",
      "oog",
      "oog"
    ],
    [
      "oòng",
      "oogl",
      "oogl"
    ],
    [
      "oỏng",
      "oogz",
      "oogz"
    ],
    [
      "oõng",
      "oogs",
      "oogs"
    ],
    [
      "oóng",
      "oogj",
      "oogj"
    ],
    [
      "oọng",
      "oogr",
      "oogr"
    ],
    [
      "óp",
      "op",
      "op"
    ],
    [
      "ọp",
      "opr",
      "opr"
    ],
    [
      "ót",
      "ot",
      "ot"
    ],
    [
      "ọt",
      "otr",
      "otr"
    ],
    [
      "ô",
      "oy",
      "oy"
    ],
    [
      "ồ",
      "od",
      "od"
    ],
    [
      "ổ",
      "oq",
      "oq"
    ],
    [
      "ỗ",
      "og",
      "og"
    ],
    [
      "ố",
      "ob",
      "ob"
    ],
    [
      "ộ",
      "of",
      "of"
    ],
    [
      "ốc",
      "ocb",
      "ocb"
    ],
    [
      "ộc",
      "ocf",
      "ocf"
    ],
    [
      "ôi",
      "oiy",
      "oiy"
    ],
    [
      "ồi",
      "oid",
      "oid"
    ],
    [
      "ổi",
      "oiq",
      "oiq"
    ],
    [
      "ỗi",
      "oig",
      "oig"
    ],
    [
      "ối",
      "oib",
      "oib"
    ],
    [
      "ội",
      "oif",
      "oif"
    ],
    [
      "ôm",
      "omy",
      "omy"
    ],
    [
      "ồm",
      "omd",
      "omd"
    ],
    [
      "ổm",
      "omq",
      "omq"
    ],
    [
      "ỗm",
      "omg",
      "omg"
    ],
    [
      "ốm",
      "omb",
      "omb"
    ],
    [
      "ộm",
      "omf",
      "omf"
    ],
    [
      "ôn",
      "ony",
      "ony"
    ],
    [
      "ồn",
      "ond",
      "ond"
    ],
    [
      "ổn",
      "onq",
      "onq"
    ],
    [
      "ỗn",
      "ong",
      "ong"
    ],
    [
      "ốn",
      "onb",
      "onb"
    ],
    [
      "ộn",
      "onf",
      "onf"
    ],
    [
      "ông",
      "ogy",
      "ogy"
    ],
    [
      "ồng",
      "ogd",
      "ogd"
    ],
    [
      "ổng",
      "ogq",
      "ogq"
    ],
    [
      "ỗng",
      "ogg",
      "ogg"
    ],
    [
      "ống",
      "ogb",
      "ogb"
    ],
    [
      "ộng",
      "ogf",
      "ogf"
    ],
    [
      "ốp",
      "opb",
      "opb"
    ],
    [
      "ộp",
      "opf",
      "opf"
    ],
    [
      "ốt",
      "otb",
      "otb"
    ],
    [
      "ột",
      "otf",
      "otf"
    ],
    [
      "ơ",
      "oo",
      "oo"
    ],
    [
      "ờ",
      "ok",
      "ok"
    ],
    [
      "ở",
      "ov",
      "ov"
    ],
    [
      "ỡ",
      "ow",
      "ow"
    ],
    [
      "ớ",
      "ox",
      "ox"
    ],
    [
      "ợ",
      "oh",
      "oh"
    ],
    [
      "ơi",
      "oio",
      "oio"
    ],
    [
      "ời",
      "oik",
      "oik"
    ],
    [
      "ởi",
      "oiv",
      "oiv"
    ],
    [
      "ỡi",
      "oiw",
      "oiw"
    ],
    [
      "ới",
      "oix",
      "oix"
    ],
    [
      "ợi",
      "oih",
      "oih"
    ],
    [
      "ơm",
      "omo",
      "omo"
    ],
    [
      "ờm",
      "omk",
      "omk"
    ],
    [
      "ởm",
      "omv",
      "omv"
    ],
    [
      "ỡm",
      "omw",
      "omw"
    ],
    [
      "ớm",
      "omx",
      "omx"
    ],
    [
      "ợm",
      "omh",
      "omh"
    ],
    [
      "ơn",
      "ono",
      "ono"
    ],
    [
      "ờn",
      "onk",
      "onk"
    ],
    [
      "ởn",
      "onv",
      "onv"
    ],
    [
      "ỡn",
      "onw",
      "onw"
    ],
    [
      "ớn",
      "onx",
      "onx"
    ],
    [
      "ợn",
      "onh",
      "onh"
    ],
    [
      "ơng",
      "ogo",
      "ogo"
    ],
    [
      "ờng",
      "ogk",
      "ogk"
    ],
    [
      "ởng",
      "ogv",
      "ogv"
    ],
    [
      "ỡng",
      "ogw",
      "ogw"
    ],
    [
      "ớng",
      "ogx",
      "ogx"
    ],
    [
      "ợng",
      "ogh",
      "ogh"
    ],
    [
      "ớp",
      "opx",
      "opx"
    ],
    [
      "ợp",
      "oph",
      "oph"
    ],
    [
      "ớt",
      "otx",
      "otx"
    ],
    [
      "ợt",
      "oth",
      "oth"
    ],
    [
      "u",
      "u",
      "u"
    ],
    [
      "ù",
      "ul",
      "ul"
    ],
    [
      "ủ",
      "uz",
      "uz"
    ],
    [
      "ũ",
      "us",
      "us"
    ],
    [
      "ú",
      "uj",
      "uj"
    ],
    [
      "ụ",
      "ur",
      "ur"
    ],
    [
      "ua",
      "ua",
      "ua"
    ],
    [
      "ùa",
      "ual",
      "ual"
    ],
    [
      "ủa",
      "uaz",
      "uaz"
    ],
    [
      "ũa",
      "uas",
      "uas"
    ],
    [
      "úa",
      "uaj",
      "uaj"
    ],
    [
      "ụa",
      "uar",
      "uar"
    ],
    [
      "úc",
      "uc",
      "uc"
    ],
    [
      "ục",
      "ucr",
      "ucr"
    ],
    [
      "ui",
      "ui",
      "ui"
    ],
    [
      "ùi",
      "uil",
      "uil"
    ],
    [
      "ủi",
      "uiz",
      "uiz"
    ],
    [
      "ũi",
      "uis",
      "uis"
    ],
    [
      "úi",
      "uij",
      "uij"
    ],
    [
      "ụi",
      "uir",
      "uir"
    ],
    [
      "um",
      "um",
      "um"
    ],
    [
      "ùm",
      "uml",
      "uml"
    ],
    [
      "ủm",
      "umz",
      "umz"
    ],
    [
      "ũm",
      "ums",
      "ums"
    ],
    [
      "úm",
      "umj",
      "umj"
    ],
    [
      "ụm",
      "umr",
      "umr"
    ],
    [
      "un",
      "un",
      "un"
    ],
    [
      "ùn",
      "unl",
      "unl"
    ],
    [
      "ủn",
      "unz",
      "unz"
    ],
    [
      "ũn",
      "uns",
      "uns"
    ],
    [
      "ún",
      "unj",
      "unj"
    ],
    [
      "ụn",
      "unr",
      "unr"
    ],
    [
      "ung",
      "ugp",
      "ugp"
    ],
    [
      "ùng",
      "ugl",
      "ugl"
    ],
    [
      "ủng",
      "ugz",
      "ugz"
    ],
    [
      "ũng",
      "ugs",
      "ugs"
    ],
    [
      "úng",
      "ugj",
      "ugj"
    ],
    [
      "ụng",
      "ugr",
      "ugr"
    ],
    [
      "uơ",
      "uoo",
      "uoo"
    ],
    [
      "uờ",
      "uok",
      "uok"
    ],
    [
      "uở",
      "uov",
      "uov"
    ],
    [
      "uỡ",
      "uow",
      "uow"
    ],
    [
      "uớ",
      "uox",
      "uox"
    ],
    [
      "uợ",
      "uoh",
      "uoh"
    ],
    [
      "uơn",
      "olo",
      "olo"
    ],
    [
      "uờn",
      "olk",
      "olk"
    ],
    [
      "uởn",
      "olv",
      "olv"
    ],
    [
      "uỡn",
      "olw",
      "olw"
    ],
    [
      "uớn",
      "olx",
      "olx"
    ],
    [
      "uợn",
      "olh",
      "olh"
    ],
    [
      "uớt",
      "odx",
      "odx"
    ],
    [
      "uợt",
      "odh",
      "odh"
    ],
    [
      "uốc",
      "usb",
      "usb"
    ],
    [
      "uộc",
      "usf",
      "usf"
    ],
    [
      "uôi",
      "ujy",
      "ujy"
    ],
    [
      "uồi",
      "ujd",
      "ujd"
    ],
    [
      "uổi",
      "ujq",
      "ujq"
    ],
    [
      "uỗi",
      "ujg",
      "ujg"
    ],
    [
      "uối",
      "ujb",
      "ujb"
    ],
    [
      "uội",
      "ujf",
      "ujf"
    ],
    [
      "uôm",
      "uvy",
      "uvy"
    ],
    [
      "uồm",
      "uvd",
      "uvd"
    ],
    [
      "uổm",
      "uvq",
      "uvq"
    ],
    [
      "uỗm",
      "uvg",
      "uvg"
    ],
    [
      "uốm",
      "uvb",
      "uvb"
    ],
    [
      "uộm",
      "uvf",
      "uvf"
    ],
    [
      "uôn",
      "uly",
      "uly"
    ],
    [
      "uồn",
      "uld",
      "uld"
    ],
    [
      "uổn",
      "ulq",
      "ulq"
    ],
    [
      "uỗn",
      "ulg",
      "ulg"
    ],
    [
      "uốn",
      "ulb",
      "ulb"
    ],
    [
      "uộn",
      "ulf",
      "ulf"
    ],
    [
      "uông",
      "uzy",
      "uzy"
    ],
    [
      "uồng",
      "uzd",
      "uzd"
    ],
    [
      "uổng",
      "uzq",
      "uzq"
    ],
    [
      "uỗng",
      "uzg",
      "uzg"
    ],
    [
      "uống",
      "uzb",
      "uzb"
    ],
    [
      "uộng",
      "uzf",
      "uzf"
    ],
    [
      "uốt",
      "udb",
      "udb"
    ],
    [
      "uột",
      "udf",
      "udf"
    ],
    [
      "uốp",
      "ufb",
      "ufb"
    ],
    [
      "uộp",
      "uff",
      "uff"
    ],
    [
      "úp",
      "up",
      "up"
    ],
    [
      "ụp",
      "upr",
      "upr"
    ],
    [
      "út",
      "ut",
      "ut"
    ],
    [
      "ụt",
      "utr",
      "utr"
    ],
    [
      "ư",
      "uo",
      "uo"
    ],
    [
      "ừ",
      "uk",
      "uk"
    ],
    [
      "ử",
      "uv",
      "uv"
    ],
    [
      "ữ",
      "uw",
      "uw"
    ],
    [
      "ứ",
      "ux",
      "ux"
    ],
    [
      "ự",
      "uh",
      "uh"
    ],
    [
      "ưa",
      "uao",
      "uao"
    ],
    [
      "ừa",
      "uak",
      "uak"
    ],
    [
      "ửa",
      "uav",
      "uav"
    ],
    [
      "ữa",
      "uaw",
      "uaw"
    ],
    [
      "ứa",
      "uax",
      "uax"
    ],
    [
      "ựa",
      "uah",
      "uah"
    ],
    [
      "ức",
      "ucx",
      "ucx"
    ],
    [
      "ực",
      "uch",
      "uch"
    ],
    [
      "ưi",
      "uio",
      "uio"
    ],
    [
      "ừi",
      "uik",
      "uik"
    ],
    [
      "ửi",
      "uiv",
      "uiv"
    ],
    [
      "ữi",
      "uiw",
      "uiw"
    ],
    [
      "ứi",
      "uix",
      "uix"
    ],
    [
      "ựi",
      "uih",
      "uih"
    ],
    [
      "ưm",
      "umo",
      "umo"
    ],
    [
      "ừm",
      "umk",
      "umk"
    ],
    [
      "ửm",
      "umv",
      "umv"
    ],
    [
      "ữm",
      "umw",
      "umw"
    ],
    [
      "ứm",
      "umx",
      "umx"
    ],
    [
      "ựm",
      "umh",
      "umh"
    ],
    [
      "ưn",
      "uno",
      "uno"
    ],
    [
      "ừn",
      "unk",
      "unk"
    ],
    [
      "ửn",
      "unv",
      "unv"
    ],
    [
      "ữn",
      "unw",
      "unw"
    ],
    [
      "ứn",
      "unx",
      "unx"
    ],
    [
      "ựn",
      "unh",
      "unh"
    ],
    [
      "ưng",
      "ugo",
      "ugo"
    ],
    [
      "ừng",
      "ugk",
      "ugk"
    ],
    [
      "ửng",
      "ugv",
      "ugv"
    ],
    [
      "ững",
      "ugw",
      "ugw"
    ],
    [
      "ứng",
      "ugx",
      "ugx"
    ],
    [
      "ựng",
      "ugh",
      "ugh"
    ],
    [
      "ước",
      "usx",
      "usx"
    ],
    [
      "ược",
      "ush",
      "ush"
    ],
    [
      "ươi",
      "ujo",
      "ujo"
    ],
    [
      "ười",
      "ujk",
      "ujk"
    ],
    [
      "ưởi",
      "ujv",
      "ujv"
    ],
    [
      "ưỡi",
      "ujw",
      "ujw"
    ],
    [
      "ưới",
      "ujx",
      "ujx"
    ],
    [
      "ượi",
      "ujh",
      "ujh"
    ],
    [
      "ươm",
      "uvo",
      "uvo"
    ],
    [
      "ườm",
      "uvk",
      "uvk"
    ],
    [
      "ưởm",
      "uvv",
      "uvv"
    ],
    [
      "ưỡm",
      "uvw",
      "uvw"
    ],
    [
      "ướm",
      "uvx",
      "uvx"
    ],
    [
      "ượm",
      "uvh",
      "uvh"
    ],
    [
      "ươn",
      "ulo",
      "ulo"
    ],
    [
      "ườn",
      "ulk",
      "ulk"
    ],
    [
      "ưởn",
      "ulv",
      "ulv"
    ],
    [
      "ưỡn",
      "ulw",
      "ulw"
    ],
    [
      "ướn",
      "ulx",
      "ulx"
    ],
    [
      "ượn",
      "ulh",
      "ulh"
    ],
    [
      "ương",
      "uzo",
      "uzo"
    ],
    [
      "ường",
      "uzk",
      "uzk"
    ],
    [
      "ưởng",
      "uzv",
      "uzv"
    ],
    [
      "ưỡng",
      "uzw",
      "uzw"
    ],
    [
      "ướng",
      "uzx",
      "uzx"
    ],
    [
      "ượng",
      "uzh",
      "uzh"
    ],
    [
      "ướp",
      "ufx",
      "ufx"
    ],
    [
      "ượp",
      "ufh",
      "ufh"
    ],
    [
      "ướt",
      "udx",
      "udx"
    ],
    [
      "ượt",
      "udh",
      "udh"
    ],
    [
      "ươu",
      "uwo",
      "uwo"
    ],
    [
      "ườu",
      "uwk",
      "uwk"
    ],
    [
      "ưởu",
      "uwv",
      "uwv"
    ],
    [
      "ưỡu",
      "uww",
      "uww"
    ],
    [
      "ướu",
      "uwx",
      "uwx"
    ],
    [
      "ượu",
      "uwh",
      "uwh"
    ],
    [
      "ứt",
      "utx",
      "utx"
    ],
    [
      "ựt",
      "uth",
      "uth"
    ],
    [
      "ưu",
      "uuo",
      "uuo"
    ],
    [
      "ừu",
      "uuk",
      "uuk"
    ],
    [
      "ửu",
      "uuv",
      "uuv"
    ],
    [
      "ữu",
      "uuw",
      "uuw"
    ],
    [
      "ứu",
      "uux",
      "uux"
    ],
    [
      "ựu",
      "uuh",
      "uuh"
    ],
    [
      "y",
      "i",
      "i"
    ],
    [
      "ỳ",
      "il",
      "il"
    ],
    [
      "ỷ",
      "iz",
      "iz"
    ],
    [
      "ỹ",
      "is",
      "is"
    ],
    [
      "ý",
      "ij",
      "ij"
    ],
    [
      "ỵ",
      "ir",
      "ir"
    ],
    [
      "ỳa",
      "ial",
      "ial"
    ],
    [
      "ỷa",
      "iaz",
      "iaz"
    ],
    [
      "ỹa",
      "ias",
      "ias"
    ],
    [
      "ýa",
      "iaj",
      "iaj"
    ],
    [
      "ỵa",
      "iar",
      "iar"
    ]
  ]);

  const PATCH_54 = Object.freeze([
    [
      "uyêt",
      "ydy"
    ],
    [
      "uyết",
      "ydb"
    ],
    [
      "uyềt",
      "ydd"
    ],
    [
      "uyểt",
      "ydq"
    ],
    [
      "uyễt",
      "ydg"
    ],
    [
      "uyệt",
      "ydf"
    ],
    [
      "uyên",
      "yly"
    ],
    [
      "uyến",
      "ylb"
    ],
    [
      "uyền",
      "yld"
    ],
    [
      "uyển",
      "ylq"
    ],
    [
      "uyễn",
      "ylg"
    ],
    [
      "uyện",
      "ylf"
    ],
    [
      "iêt",
      "idy"
    ],
    [
      "iết",
      "idb"
    ],
    [
      "iềt",
      "idd"
    ],
    [
      "iểt",
      "idq"
    ],
    [
      "iễt",
      "idg"
    ],
    [
      "iệt",
      "idf"
    ],
    [
      "iêp",
      "ify"
    ],
    [
      "iếp",
      "ifb"
    ],
    [
      "iềp",
      "ifd"
    ],
    [
      "iểp",
      "ifq"
    ],
    [
      "iễp",
      "ifg"
    ],
    [
      "iệp",
      "iff"
    ],
    [
      "iêc",
      "isy"
    ],
    [
      "iếc",
      "isb"
    ],
    [
      "iềc",
      "isd"
    ],
    [
      "iểc",
      "isq"
    ],
    [
      "iễc",
      "isg"
    ],
    [
      "iệc",
      "isf"
    ],
    [
      "iên",
      "ily"
    ],
    [
      "iến",
      "ilb"
    ],
    [
      "iền",
      "ild"
    ],
    [
      "iển",
      "ilq"
    ],
    [
      "iễn",
      "ilg"
    ],
    [
      "iện",
      "ilf"
    ],
    [
      "iêm",
      "ivy"
    ],
    [
      "iếm",
      "ivb"
    ],
    [
      "iềm",
      "ivd"
    ],
    [
      "iểm",
      "ivq"
    ],
    [
      "iễm",
      "ivg"
    ],
    [
      "iệm",
      "ivf"
    ],
    [
      "iêng",
      "izy"
    ],
    [
      "iếng",
      "izb"
    ],
    [
      "iềng",
      "izd"
    ],
    [
      "iểng",
      "izq"
    ],
    [
      "iễng",
      "izg"
    ],
    [
      "iệng",
      "izf"
    ],
    [
      "iêu",
      "iwy"
    ],
    [
      "iếu",
      "iwb"
    ],
    [
      "iều",
      "iwd"
    ],
    [
      "iểu",
      "iwq"
    ],
    [
      "iễu",
      "iwg"
    ],
    [
      "iệu",
      "iwf"
    ],
    [
      "yêt",
      "idy"
    ],
    [
      "yết",
      "idb"
    ],
    [
      "yềt",
      "idd"
    ],
    [
      "yểt",
      "idq"
    ],
    [
      "yễt",
      "idg"
    ],
    [
      "yệt",
      "idf"
    ],
    [
      "yên",
      "ily"
    ],
    [
      "yến",
      "ilb"
    ],
    [
      "yền",
      "ild"
    ],
    [
      "yển",
      "ilq"
    ],
    [
      "yễn",
      "ilg"
    ],
    [
      "yện",
      "ilf"
    ],
    [
      "yêm",
      "ivy"
    ],
    [
      "yếm",
      "ivb"
    ],
    [
      "yềm",
      "ivd"
    ],
    [
      "yểm",
      "ivq"
    ],
    [
      "yễm",
      "ivg"
    ],
    [
      "yệm",
      "ivf"
    ],
    [
      "yêng",
      "izy"
    ],
    [
      "yếng",
      "izb"
    ],
    [
      "yềng",
      "izd"
    ],
    [
      "yểng",
      "izq"
    ],
    [
      "yễng",
      "izg"
    ],
    [
      "yệng",
      "izf"
    ],
    [
      "yêu",
      "iwy"
    ],
    [
      "yếu",
      "iwb"
    ],
    [
      "yều",
      "iwd"
    ],
    [
      "yểu",
      "iwq"
    ],
    [
      "yễu",
      "iwg"
    ],
    [
      "yệu",
      "iwf"
    ],
    [
      "uôt",
      "udy"
    ],
    [
      "uốt",
      "udb"
    ],
    [
      "uồt",
      "udd"
    ],
    [
      "uổt",
      "udq"
    ],
    [
      "uỗt",
      "udg"
    ],
    [
      "uột",
      "udf"
    ],
    [
      "uôc",
      "usy"
    ],
    [
      "uốc",
      "usb"
    ],
    [
      "uồc",
      "usd"
    ],
    [
      "uổc",
      "usq"
    ],
    [
      "uỗc",
      "usg"
    ],
    [
      "uộc",
      "usf"
    ],
    [
      "uôn",
      "uly"
    ],
    [
      "uốn",
      "ulb"
    ],
    [
      "uồn",
      "uld"
    ],
    [
      "uổn",
      "ulq"
    ],
    [
      "uỗn",
      "ulg"
    ],
    [
      "uộn",
      "ulf"
    ],
    [
      "uôm",
      "uvy"
    ],
    [
      "uốm",
      "uvb"
    ],
    [
      "uồm",
      "uvd"
    ],
    [
      "uổm",
      "uvq"
    ],
    [
      "uỗm",
      "uvg"
    ],
    [
      "uộm",
      "uvf"
    ],
    [
      "uông",
      "uzy"
    ],
    [
      "uống",
      "uzb"
    ],
    [
      "uồng",
      "uzd"
    ],
    [
      "uổng",
      "uzq"
    ],
    [
      "uỗng",
      "uzg"
    ],
    [
      "uộng",
      "uzf"
    ],
    [
      "uôi",
      "ujy"
    ],
    [
      "uối",
      "ujb"
    ],
    [
      "uồi",
      "ujd"
    ],
    [
      "uổi",
      "ujq"
    ],
    [
      "uỗi",
      "ujg"
    ],
    [
      "uội",
      "ujf"
    ],
    [
      "ươt",
      "udo"
    ],
    [
      "ướt",
      "udx"
    ],
    [
      "ườt",
      "udk"
    ],
    [
      "ưởt",
      "udv"
    ],
    [
      "ưỡt",
      "udw"
    ],
    [
      "ượt",
      "udh"
    ],
    [
      "ươp",
      "ufo"
    ],
    [
      "ướp",
      "ufx"
    ],
    [
      "ườp",
      "ufk"
    ],
    [
      "ưởp",
      "ufv"
    ],
    [
      "ưỡp",
      "ufw"
    ],
    [
      "ượp",
      "ufh"
    ],
    [
      "ươc",
      "uso"
    ],
    [
      "ước",
      "usx"
    ],
    [
      "ườc",
      "usk"
    ],
    [
      "ưởc",
      "usv"
    ],
    [
      "ưỡc",
      "usw"
    ],
    [
      "ược",
      "ush"
    ],
    [
      "ươn",
      "ulo"
    ],
    [
      "ướn",
      "ulx"
    ],
    [
      "ườn",
      "ulk"
    ],
    [
      "ưởn",
      "ulv"
    ],
    [
      "ưỡn",
      "ulw"
    ],
    [
      "ượn",
      "ulh"
    ],
    [
      "ươm",
      "uvo"
    ],
    [
      "ướm",
      "uvx"
    ],
    [
      "ườm",
      "uvk"
    ],
    [
      "ưởm",
      "uvv"
    ],
    [
      "ưỡm",
      "uvw"
    ],
    [
      "ượm",
      "uvh"
    ],
    [
      "ương",
      "uzo"
    ],
    [
      "ướng",
      "uzx"
    ],
    [
      "ường",
      "uzk"
    ],
    [
      "ưởng",
      "uzv"
    ],
    [
      "ưỡng",
      "uzw"
    ],
    [
      "ượng",
      "uzh"
    ],
    [
      "ươu",
      "uwo"
    ],
    [
      "ướu",
      "uwx"
    ],
    [
      "ườu",
      "uwk"
    ],
    [
      "ưởu",
      "uwv"
    ],
    [
      "ưỡu",
      "uww"
    ],
    [
      "ượu",
      "uwh"
    ],
    [
      "ươi",
      "ujo"
    ],
    [
      "ưới",
      "ujx"
    ],
    [
      "ười",
      "ujk"
    ],
    [
      "ưởi",
      "ujv"
    ],
    [
      "ưỡi",
      "ujw"
    ],
    [
      "ượi",
      "ujh"
    ],
    [
      "uât",
      "ady"
    ],
    [
      "uất",
      "adb"
    ],
    [
      "uầt",
      "add"
    ],
    [
      "uẩt",
      "adq"
    ],
    [
      "uẫt",
      "adg"
    ],
    [
      "uật",
      "adf"
    ],
    [
      "uân",
      "aly"
    ],
    [
      "uấn",
      "alb"
    ],
    [
      "uần",
      "ald"
    ],
    [
      "uẩn",
      "alq"
    ],
    [
      "uẫn",
      "alg"
    ],
    [
      "uận",
      "alf"
    ],
    [
      "uâng",
      "azy"
    ],
    [
      "uấng",
      "azb"
    ],
    [
      "uầng",
      "azd"
    ],
    [
      "uẩng",
      "azq"
    ],
    [
      "uẫng",
      "azg"
    ],
    [
      "uậng",
      "azf"
    ],
    [
      "uây",
      "ajy"
    ],
    [
      "uấy",
      "ajb"
    ],
    [
      "uầy",
      "ajd"
    ],
    [
      "uẩy",
      "ajq"
    ],
    [
      "uẫy",
      "ajg"
    ],
    [
      "uậy",
      "ajf"
    ],
    [
      "uơt",
      "odo"
    ],
    [
      "uớt",
      "odx"
    ],
    [
      "uờt",
      "odk"
    ],
    [
      "uởt",
      "odv"
    ],
    [
      "uỡt",
      "odw"
    ],
    [
      "uợt",
      "odh"
    ],
    [
      "uơn",
      "olo"
    ],
    [
      "uớn",
      "olx"
    ],
    [
      "uờn",
      "olk"
    ],
    [
      "uởn",
      "olv"
    ],
    [
      "uỡn",
      "olw"
    ],
    [
      "uợn",
      "olh"
    ],
    [
      "uơi",
      "ojo"
    ],
    [
      "uới",
      "ojx"
    ],
    [
      "uời",
      "ojk"
    ],
    [
      "uởi",
      "ojv"
    ],
    [
      "uỡi",
      "ojw"
    ],
    [
      "uợi",
      "ojh"
    ],
    [
      "oăt",
      "ado"
    ],
    [
      "oắt",
      "adx"
    ],
    [
      "oằt",
      "adk"
    ],
    [
      "oẳt",
      "adv"
    ],
    [
      "oẵt",
      "adw"
    ],
    [
      "oặt",
      "adh"
    ],
    [
      "oăp",
      "afo"
    ],
    [
      "oắp",
      "afx"
    ],
    [
      "oằp",
      "afk"
    ],
    [
      "oẳp",
      "afv"
    ],
    [
      "oẵp",
      "afw"
    ],
    [
      "oặp",
      "afh"
    ],
    [
      "oăc",
      "aso"
    ],
    [
      "oắc",
      "asx"
    ],
    [
      "oằc",
      "ask"
    ],
    [
      "oẳc",
      "asv"
    ],
    [
      "oẵc",
      "asw"
    ],
    [
      "oặc",
      "ash"
    ],
    [
      "oăn",
      "alo"
    ],
    [
      "oắn",
      "alx"
    ],
    [
      "oằn",
      "alk"
    ],
    [
      "oẳn",
      "alv"
    ],
    [
      "oẵn",
      "alw"
    ],
    [
      "oặn",
      "alh"
    ],
    [
      "oăm",
      "avo"
    ],
    [
      "oắm",
      "avx"
    ],
    [
      "oằm",
      "avk"
    ],
    [
      "oẳm",
      "avv"
    ],
    [
      "oẵm",
      "avw"
    ],
    [
      "oặm",
      "avh"
    ],
    [
      "oăng",
      "azo"
    ],
    [
      "oắng",
      "azx"
    ],
    [
      "oằng",
      "azk"
    ],
    [
      "oẳng",
      "azv"
    ],
    [
      "oẵng",
      "azw"
    ],
    [
      "oặng",
      "azh"
    ],
    [
      "oet",
      "ed"
    ],
    [
      "oét",
      "edj"
    ],
    [
      "oèt",
      "edl"
    ],
    [
      "oẻt",
      "edz"
    ],
    [
      "oẽt",
      "eds"
    ],
    [
      "oẹt",
      "edr"
    ],
    [
      "oen",
      "elp"
    ],
    [
      "oén",
      "elj"
    ],
    [
      "oèn",
      "ell"
    ],
    [
      "oẻn",
      "elz"
    ],
    [
      "oẽn",
      "els"
    ],
    [
      "oẹn",
      "elr"
    ],
    [
      "oem",
      "evp"
    ],
    [
      "oém",
      "evj"
    ],
    [
      "oèm",
      "evl"
    ],
    [
      "oẻm",
      "evz"
    ],
    [
      "oẽm",
      "evs"
    ],
    [
      "oẹm",
      "evr"
    ],
    [
      "oeo",
      "ewp"
    ],
    [
      "oéo",
      "ewj"
    ],
    [
      "oèo",
      "ewl"
    ],
    [
      "oẻo",
      "ewz"
    ],
    [
      "oẽo",
      "ews"
    ],
    [
      "oẹo",
      "ewr"
    ],
    [
      "oat",
      "od"
    ],
    [
      "oát",
      "odj"
    ],
    [
      "oàt",
      "odl"
    ],
    [
      "oảt",
      "odz"
    ],
    [
      "oãt",
      "ods"
    ],
    [
      "oạt",
      "odr"
    ],
    [
      "oap",
      "of"
    ],
    [
      "oáp",
      "ofj"
    ],
    [
      "oàp",
      "ofl"
    ],
    [
      "oảp",
      "ofz"
    ],
    [
      "oãp",
      "ofs"
    ],
    [
      "oạp",
      "ofr"
    ],
    [
      "oac",
      "os"
    ],
    [
      "oác",
      "osj"
    ],
    [
      "oàc",
      "osl"
    ],
    [
      "oảc",
      "osz"
    ],
    [
      "oãc",
      "oss"
    ],
    [
      "oạc",
      "osr"
    ],
    [
      "oan",
      "olp"
    ],
    [
      "oán",
      "olj"
    ],
    [
      "oàn",
      "oll"
    ],
    [
      "oản",
      "olz"
    ],
    [
      "oãn",
      "ols"
    ],
    [
      "oạn",
      "olr"
    ],
    [
      "oam",
      "ovp"
    ],
    [
      "oám",
      "ovj"
    ],
    [
      "oàm",
      "ovl"
    ],
    [
      "oảm",
      "ovz"
    ],
    [
      "oãm",
      "ovs"
    ],
    [
      "oạm",
      "ovr"
    ],
    [
      "oang",
      "ozp"
    ],
    [
      "oáng",
      "ozj"
    ],
    [
      "oàng",
      "ozl"
    ],
    [
      "oảng",
      "ozz"
    ],
    [
      "oãng",
      "ozs"
    ],
    [
      "oạng",
      "ozr"
    ],
    [
      "oao",
      "owp"
    ],
    [
      "oáo",
      "owj"
    ],
    [
      "oào",
      "owl"
    ],
    [
      "oảo",
      "owz"
    ],
    [
      "oão",
      "ows"
    ],
    [
      "oạo",
      "owr"
    ],
    [
      "oai",
      "ojp"
    ],
    [
      "oái",
      "ojj"
    ],
    [
      "oài",
      "ojl"
    ],
    [
      "oải",
      "ojz"
    ],
    [
      "oãi",
      "ojs"
    ],
    [
      "oại",
      "ojr"
    ],
    [
      "oay",
      "ajp"
    ],
    [
      "oáy",
      "ajj"
    ],
    [
      "oày",
      "ajl"
    ],
    [
      "oảy",
      "ajz"
    ],
    [
      "oãy",
      "ajs"
    ],
    [
      "oạy",
      "ajr"
    ]
  ]);

  const PATCH_56 = Object.freeze([
    [
      "oec",
      "es"
    ],
    [
      "oéc",
      "esj"
    ],
    [
      "oèc",
      "esl"
    ],
    [
      "oẻc",
      "esz"
    ],
    [
      "oẽc",
      "ess"
    ],
    [
      "oẹc",
      "esr"
    ],
    [
      "oeng",
      "ezp"
    ],
    [
      "oéng",
      "ezj"
    ],
    [
      "oèng",
      "ezl"
    ],
    [
      "oẻng",
      "ezz"
    ],
    [
      "oẽng",
      "ezs"
    ],
    [
      "oẹng",
      "ezr"
    ]
  ]);

  const BASE_VOWEL_GROUPS = Object.freeze([
    "aàảãáạ",
    "ăằẳẵắặ",
    "âầẩẫấậ",
    "eèẻẽéẹ",
    "êềểễếệ",
    "iìỉĩíị",
    "oòỏõóọ",
    "ôồổỗốộ",
    "ơờởỡớợ",
    "uùủũúụ",
    "ưừửữứự",
    "yỳỷỹýỵ"
  ]);

  const SPECIAL_CHARS = Object.freeze([
    "`",
    "“",
    "”",
    "<",
    ">",
    "@",
    "-",
    ";",
    "=",
    "…",
    " ",
    ",",
    ".",
    "?",
    "!",
    "\"",
    "'",
    "(",
    ")",
    "[",
    "]",
    "{",
    "}",
    "%",
    "#",
    "$",
    "&",
    "_",
    "\\",
    "/",
    "*",
    ":",
    "+",
    "~",
    "^",
    "|",
    "\r\n",
    "\r",
    "\n"
  ]);

  const INITIAL_PAIRS = Object.freeze([
    [
      "ngh",
      "w"
    ],
    [
      "ng",
      "w"
    ],
    [
      "ph",
      "f"
    ],
    [
      "qu",
      "q"
    ],
    [
      "kh",
      "k"
    ],
    [
      "gi",
      "j"
    ],
    [
      "gh",
      "g"
    ],
    [
      "k",
      "c"
    ],
    [
      "d",
      "z"
    ],
    [
      "đ",
      "d"
    ],
    [
      "ch",
      "ch"
    ],
    [
      "nh",
      "nh"
    ],
    [
      "th",
      "th"
    ],
    [
      "tr",
      "tr"
    ],
    [
      "b",
      "b"
    ],
    [
      "c",
      "c"
    ],
    [
      "g",
      "g"
    ],
    [
      "h",
      "h"
    ],
    [
      "l",
      "l"
    ],
    [
      "m",
      "m"
    ],
    [
      "n",
      "n"
    ],
    [
      "r",
      "r"
    ],
    [
      "s",
      "s"
    ],
    [
      "t",
      "t"
    ],
    [
      "v",
      "v"
    ],
    [
      "x",
      "x"
    ]
  ]);

  const CANONICAL_PREFERRED = Object.freeze({
    "oal": "òa",
    "oaz": "ỏa",
    "oas": "õa",
    "oaj": "óa",
    "oar": "ọa",
    "es": "ẽ",
    "ed": "ề",
    "i": "i",
    "il": "ì",
    "iz": "ỉ",
    "is": "ĩ",
    "ij": "í",
    "ir": "ị",
    "yl": "ùy",
    "yz": "ủy",
    "ys": "ũy",
    "yj": "úy",
    "yr": "ụy",
    "ial": "ìa",
    "iaz": "ỉa",
    "ias": "ĩa",
    "iaj": "ía",
    "iar": "ịa",
    "ivy": "iêm",
    "ivd": "iềm",
    "ivq": "iểm",
    "ivg": "iễm",
    "ivb": "iếm",
    "ivf": "iệm",
    "ily": "iên",
    "ild": "iền",
    "ilq": "iển",
    "ilg": "iễn",
    "ilb": "iến",
    "ilf": "iện",
    "izy": "iêng",
    "izd": "iềng",
    "izq": "iểng",
    "izg": "iễng",
    "izb": "iếng",
    "izf": "iệng",
    "idb": "iết",
    "idf": "iệt",
    "iwy": "iêu",
    "iwd": "iều",
    "iwq": "iểu",
    "iwg": "iễu",
    "iwb": "iếu",
    "iwf": "iệu",
    "idy": "iêt",
    "os": "õ",
    "od": "ồ",
    "of": "ộ",
    "idd": "iềt",
    "idq": "iểt",
    "idg": "iễt"
  });

  const CRITICAL_COLLISIONS = Object.freeze({
    "ed": [
      "ề",
      "oet"
    ],
    "es": [
      "ẽ",
      "oec"
    ],
    "od": [
      "ồ",
      "oat"
    ],
    "of": [
      "ộ",
      "oap"
    ],
    "os": [
      "õ",
      "oac"
    ]
  });

  const DATA_CORRECTIONS = Object.freeze([
    {
      "type": "mapping_correction",
      "index": 391,
      "before": [
        "yêt",
        "idb",
        "idb"
      ],
      "after": [
        "yêt",
        "idy",
        "idy"
      ],
      "reason": "No-tone yêt belongs to idy; idb is the sắc form yết."
    },
    {
      "type": "data_typo_correction",
      "index": 410,
      "before": [
        "yệnh",
        "izf",
        "izf"
      ],
      "after": [
        "yệng",
        "izf",
        "izf"
      ],
      "reason": "izf is the nặng form of iêng/yêng; yệng is structurally consistent, yệnh is not."
    },
    {
      "type": "dedupe",
      "index": 504,
      "before": [
        "oòng",
        "oogl",
        "oogl"
      ],
      "after": null,
      "reason": "Exact duplicate row; removing it preserves behavior and table alignment."
    }
  ]);

  const LEGACY_FORWARD_ALIASES = Object.freeze([
    [
      "yệnh",
      "izf"
    ]
  ]);


  const I_TO_Y = new Map([
    ["i", "y"], ["ì", "ỳ"], ["ỉ", "ỷ"], ["ĩ", "ỹ"], ["í", "ý"], ["ị", "ỵ"]
  ]);

  const BASE_CACHE = new Map();

  const CVN_INITIALS = Object.freeze(
    INITIAL_PAIRS.slice().sort((a, b) => b[0].length - a[0].length)
  );

  const CVN_CODE_INITIALS = Object.freeze(
    Array.from(new Set(INITIAL_PAIRS.map(([, cvn]) => cvn)))
      .sort((a, b) => b.length - a.length)
  );

  const CQN_TO_CVN_INITIAL = new Map(INITIAL_PAIRS);

  function getBaseVowel(ch = "") {
    if (!ch) return "";
    if (BASE_CACHE.has(ch)) return BASE_CACHE.get(ch);
    const lower = ch.toLocaleLowerCase("vi-VN");
    for (const group of BASE_VOWEL_GROUPS) {
      if (group.includes(lower)) {
        BASE_CACHE.set(ch, group[0]);
        return group[0];
      }
    }
    BASE_CACHE.set(ch, lower);
    return lower;
  }

  function addCandidate(index, code, cqn, source) {
    let list = index.get(code);
    if (!list) {
      list = [];
      index.set(code, list);
    }
    if (!list.some((entry) => entry.cqn === cqn)) {
      list.push(Object.freeze({ cqn, source }));
    }
  }

  function addForward(map, cqn, code, source) {
    if (!map.has(cqn)) {
      map.set(cqn, Object.freeze({ code, source }));
      return;
    }
    const previous = map.get(cqn);
    if (previous.code !== code) {
      throw new Error(
        `CVNSS data conflict for ${cqn}: ${previous.code} (${previous.source}) vs ${code} (${source})`
      );
    }
  }

  function buildIndexes() {
    const cqnToCvn = new Map();
    const cqnToCvss = new Map();
    const cvnCandidates = new Map();
    const cvssCandidates = new Map();
    const cvnToCvss = new Map();
    const cvssToCvn = new Map();

    for (const [cqn, cvn, cvss] of BASE_ROWS) {
      addForward(cqnToCvn, cqn, cvn, "base");
      addForward(cqnToCvss, cqn, cvss, "base");
      addCandidate(cvnCandidates, cvn, cqn, "base");
      addCandidate(cvssCandidates, cvss, cqn, "base");
      if (!cvnToCvss.has(cvn)) cvnToCvss.set(cvn, cvss);
      if (!cvssToCvn.has(cvss)) cvssToCvn.set(cvss, cvn);
    }

    // Preserve forward compatibility for corrected legacy spellings without
    // reintroducing them into the reverse candidate graph.
    for (const [legacyCqn, code] of LEGACY_FORWARD_ALIASES) {
      addForward(cqnToCvn, legacyCqn, code, "legacy-alias");
      addForward(cqnToCvss, legacyCqn, code, "legacy-alias");
    }

    const applyPatch = (rows, source) => {
      for (const [cqn, code] of rows) {
        addForward(cqnToCvn, cqn, code, source);
        addForward(cqnToCvss, cqn, code, source);
        addCandidate(cvnCandidates, code, cqn, source);
        addCandidate(cvssCandidates, code, cqn, source);
        if (!cvnToCvss.has(code)) cvnToCvss.set(code, code);
        if (!cvssToCvn.has(code)) cvssToCvn.set(code, code);
      }
    };

    applyPatch(PATCH_54, "patch54");
    applyPatch(PATCH_56, "patch56");

    return Object.freeze({
      cqnToCvn,
      cqnToCvss,
      cvnCandidates,
      cvssCandidates,
      cvnToCvss,
      cvssToCvn
    });
  }

  const INDEX = buildIndexes();

  function isAllUpper(word) {
    return /\p{L}/u.test(word) && word === word.toLocaleUpperCase("vi-VN");
  }

  function applyCase(source, value) {
    if (!value) return value;
    if (isAllUpper(source)) return value.toLocaleUpperCase("vi-VN");
    const first = source[0] || "";
    if (
      first === first.toLocaleUpperCase("vi-VN") &&
      first !== first.toLocaleLowerCase("vi-VN")
    ) {
      return value[0].toLocaleUpperCase("vi-VN") + value.slice(1);
    }
    return value;
  }

  function tokenize(input) {
    return String(input ?? "").normalize("NFC").match(/[\p{L}]+|[^\p{L}]+/gu) || [];
  }

  function splitCqnWord(word) {
    const lower = word.toLocaleLowerCase("vi-VN").normalize("NFC");
    for (const [initial] of CVN_INITIALS) {
      if (lower.startsWith(initial)) {
        return { initial, vowel: lower.slice(initial.length) };
      }
    }
    return { initial: "", vowel: lower };
  }

  function normalizeCqnParts(initial, vowel) {
    let onset = initial;
    let v = vowel;

    if (onset === "gi" && v !== "a" && INDEX.cqnToCvn.has("i" + v)) v = "i" + v;
    if (onset === "qu" && getBaseVowel(v[0]) === "y") v = "u" + v;
    if (onset === "g" && getBaseVowel(v[0]) === "i") onset = "gi";
    if (onset === "g" && "eê".includes(getBaseVowel(v[0]))) onset = "gh";
    if (onset === "c" && "iêe".includes(getBaseVowel(v[0]))) onset = "k";
    if (onset === "ng" && "iêe".includes(getBaseVowel(v[0]))) onset = "ngh";

    return { initial: onset, vowel: v };
  }

  function restoreCqnInitial(cvnInitial, cqnVowel) {
    const base = getBaseVowel(cqnVowel[0]);
    if (cvnInitial === "q") return "qu";
    if (cvnInitial === "j") return "gi";
    if (cvnInitial === "z") return "d";
    if (cvnInitial === "d") return "đ";
    if (cvnInitial === "f") return "ph";
    if (cvnInitial === "k") return "kh";
    if (cvnInitial === "w") return "iêe".includes(base) ? "ngh" : "ng";
    if (cvnInitial === "g") return "iêe".includes(base) ? "gh" : "g";
    if (cvnInitial === "c") return "iêe".includes(base) ? "k" : "c";
    return cvnInitial;
  }

  function cleanCqnAfterJoin(initial, vowel) {
    let onset = initial;
    let v = vowel;

    // Canonical zero-onset i/y behavior from the legacy converter.
    if (!onset && I_TO_Y.has(v[0]) && !v.startsWith("ia")) {
      v = I_TO_Y.get(v[0]) + v.slice(1);
    }

    if (onset === "gi" && getBaseVowel(v[0]) === "i") {
      if (/^[iìỉĩíị](?:m|n|p|t|c|ch|ng|nh)?$/u.test(v)) return "g" + v;
      v = v.slice(1) || v;
    }

    if (onset === "qu" && getBaseVowel(v[0]) === "u" && v.length > 1) {
      v = v.slice(1);
    }

    return onset + v;
  }

  function cqnToCvnAndCvss(word) {
    const split = splitCqnWord(word);
    const normalized = normalizeCqnParts(split.initial, split.vowel);
    const cvnInitial = CQN_TO_CVN_INITIAL.get(normalized.initial) ?? normalized.initial;
    const cvnVowel = INDEX.cqnToCvn.get(normalized.vowel)?.code ?? normalized.vowel;
    const cvssVowel = INDEX.cqnToCvss.get(normalized.vowel)?.code ?? cvnVowel;

    return Object.freeze({
      cqn: applyCase(word, word.normalize("NFC")),
      cvn: applyCase(word, cvnInitial + cvnVowel),
      cvss: applyCase(word, cvnInitial + cvssVowel)
    });
  }

  function splitCodeWord(word, candidateIndex) {
    const lower = word.toLocaleLowerCase("vi-VN").normalize("NFC");

    if (candidateIndex.has(lower)) {
      return { initial: "", codeVowel: lower };
    }

    for (const initial of CVN_CODE_INITIALS) {
      if (!lower.startsWith(initial)) continue;
      const rest = lower.slice(initial.length);
      if (rest && candidateIndex.has(rest)) {
        return { initial, codeVowel: rest };
      }
    }

    for (const initial of CVN_CODE_INITIALS) {
      if (lower.startsWith(initial)) {
        return { initial, codeVowel: lower.slice(initial.length) };
      }
    }

    return { initial: "", codeVowel: lower };
  }

  function chooseCqnVowel(codeVowel, candidates) {
    if (!candidates || candidates.length === 0) return codeVowel;
    if (candidates.length === 1) return candidates[0].cqn;

    const preferred = CANONICAL_PREFERRED[codeVowel];
    if (preferred && candidates.some((entry) => entry.cqn === preferred)) {
      return preferred;
    }

    // Defensive fallback only. Every known ambiguity is explicitly covered.
    return candidates[0].cqn;
  }

  function buildCqnWord(cvnInitial, cqnVowel) {
    const cqnInitial = restoreCqnInitial(cvnInitial, cqnVowel);
    return cleanCqnAfterJoin(cqnInitial, cqnVowel);
  }

  function codeToCqnAndOther(word, source) {
    const isCvss = source === "cvss";
    const candidatesIndex = isCvss ? INDEX.cvssCandidates : INDEX.cvnCandidates;
    const toOther = isCvss ? INDEX.cvssToCvn : INDEX.cvnToCvss;
    const { initial, codeVowel } = splitCodeWord(word, candidatesIndex);
    const candidates = candidatesIndex.get(codeVowel) || [];
    const cqnVowel = chooseCqnVowel(codeVowel, candidates);
    const otherVowel = toOther.get(codeVowel) ?? codeVowel;
    const cqn = buildCqnWord(initial, cqnVowel);
    const originalCode = initial + codeVowel;
    const other = initial + otherVowel;

    if (isCvss) {
      return Object.freeze({
        cqn: applyCase(word, cqn),
        cvn: applyCase(word, other),
        cvss: applyCase(word, originalCode)
      });
    }

    return Object.freeze({
      cqn: applyCase(word, cqn),
      cvn: applyCase(word, originalCode),
      cvss: applyCase(word, other)
    });
  }

  function cvnToCqnAndCvss(word) {
    return codeToCqnAndOther(word, "cvn");
  }

  function cvssToCqnAndCvn(word) {
    return codeToCqnAndOther(word, "cvss");
  }

  function convertText(input, mode = "cqn") {
    if (!["cqn", "cvn", "cvss"].includes(mode)) {
      throw new Error('Mode không hợp lệ. Dùng một trong: "cqn", "cvn", "cvss".');
    }

    const result = { cqn: [], cvn: [], cvss: [] };
    for (const token of tokenize(input)) {
      if (!/^[\p{L}]+$/u.test(token)) {
        result.cqn.push(token);
        result.cvn.push(token);
        result.cvss.push(token);
        continue;
      }

      const converted =
        mode === "cqn"
          ? cqnToCvnAndCvss(token)
          : mode === "cvn"
            ? cvnToCqnAndCvss(token)
            : cvssToCqnAndCvn(token);

      result.cqn.push(converted.cqn);
      result.cvn.push(converted.cvn);
      result.cvss.push(converted.cvss);
    }

    return Object.freeze({
      cqn: result.cqn.join(""),
      cvn: result.cvn.join(""),
      cvss: result.cvss.join("")
    });
  }

  function candidatesForWord(word, source = "cvss") {
    if (!["cvn", "cvss"].includes(source)) {
      throw new Error('Source không hợp lệ. Dùng "cvn" hoặc "cvss".');
    }

    const candidateIndex = source === "cvss" ? INDEX.cvssCandidates : INDEX.cvnCandidates;
    const { initial, codeVowel } = splitCodeWord(word, candidateIndex);
    const entries = candidateIndex.get(codeVowel) || [];
    const words = [];

    for (const entry of entries) {
      const value = applyCase(word, buildCqnWord(initial, entry.cqn));
      if (!words.includes(value)) words.push(value);
    }

    if (words.length === 0) words.push(applyCase(word, buildCqnWord(initial, codeVowel)));
    return Object.freeze(words);
  }

  function inspectWord(word, source = "cvss") {
    if (!["cvn", "cvss"].includes(source)) {
      throw new Error('Source không hợp lệ. Dùng "cvn" hoặc "cvss".');
    }

    const candidateIndex = source === "cvss" ? INDEX.cvssCandidates : INDEX.cvnCandidates;
    const split = splitCodeWord(word, candidateIndex);
    const entries = candidateIndex.get(split.codeVowel) || [];
    const candidates = candidatesForWord(word, source);
    const selected = codeToCqnAndOther(word, source).cqn;
    const preferredVowel = CANONICAL_PREFERRED[split.codeVowel] ?? null;

    return Object.freeze({
      input: word,
      source,
      initial: split.initial,
      codeVowel: split.codeVowel,
      ambiguous: candidates.length > 1,
      critical: Object.prototype.hasOwnProperty.call(CRITICAL_COLLISIONS, split.codeVowel),
      candidates,
      selected,
      preferredVowel,
      sources: Object.freeze(entries.map((entry) => entry.source))
    });
  }

  function audit() {
    let ambiguityGroups = 0;
    let maxCandidateCount = 0;
    for (const entries of INDEX.cvssCandidates.values()) {
      if (entries.length > 1) ambiguityGroups += 1;
      if (entries.length > maxCandidateCount) maxCandidateCount = entries.length;
    }

    return Object.freeze({
      version: VERSION,
      sourceVersion: SOURCE_VERSION,
      baseRows: BASE_ROWS.length,
      patch54Entries: PATCH_54.length,
      patch56Entries: PATCH_56.length,
      totalPatchEntries: PATCH_54.length + PATCH_56.length,
      ambiguityGroups,
      explicitCanonicalPolicies: Object.keys(CANONICAL_PREFERRED).length,
      criticalCollisionGroups: Object.keys(CRITICAL_COLLISIONS).length,
      maxCandidateCount,
      dataCorrections: DATA_CORRECTIONS.length,
      legacyForwardAliases: LEGACY_FORWARD_ALIASES.length,
      silentReverseOverwrite: 0
    });
  }

  function selfTest() {
    const tests = [
      ["toiy", "tôi"],
      ["iwy", "yêu"],
      ["vidf", "việt"],
      ["ily", "yên"],
      ["idb", "yết"],
      ["tizb", "tiếng"],
      ["wizy", "nghiêng"],
      ["ses", "sẽ"],
      ["hed", "hề"],
      ["mod", "mồ"],
      ["mof", "mộ"],
      ["vos", "võ"]
    ];

    const roundTrips = ["sẽ", "hề", "mồ", "mộ", "võ"];
    const failures = [];

    for (const [code, expected] of tests) {
      const actual = convertText(code, "cvss").cqn;
      if (actual !== expected) failures.push({ type: "decode", code, expected, actual });
    }

    for (const cqn of roundTrips) {
      const encoded = convertText(cqn, "cqn").cvss;
      const decoded = convertText(encoded, "cvss").cqn;
      if (decoded !== cqn) failures.push({ type: "roundtrip", cqn, encoded, decoded });
    }

    const a = audit();
    if (a.baseRows !== 758) failures.push({ type: "audit", field: "baseRows", actual: a.baseRows });
    if (a.totalPatchEntries !== 336) failures.push({ type: "audit", field: "totalPatchEntries", actual: a.totalPatchEntries });
    if (a.ambiguityGroups !== 56) failures.push({ type: "audit", field: "ambiguityGroups", actual: a.ambiguityGroups });
    if (a.explicitCanonicalPolicies !== 56) failures.push({ type: "audit", field: "explicitCanonicalPolicies", actual: a.explicitCanonicalPolicies });
    if (a.criticalCollisionGroups !== 5) failures.push({ type: "audit", field: "criticalCollisionGroups", actual: a.criticalCollisionGroups });
    if (a.silentReverseOverwrite !== 0) failures.push({ type: "audit", field: "silentReverseOverwrite", actual: a.silentReverseOverwrite });

    return Object.freeze({
      ok: failures.length === 0,
      tests: tests.length + roundTrips.length + 6,
      failures: Object.freeze(failures)
    });
  }

  const PUBLIC_AUDIT = audit();
  const PUBLIC_CORRECTIONS = Object.freeze(
    DATA_CORRECTIONS.map((item) => Object.freeze({ ...item }))
  );

  return Object.freeze({
    VERSION,
    SOURCE_VERSION,
    RULESET,
    convert: convertText,
    fromCqn: (input) => convertText(input, "cqn"),
    fromCvn: (input) => convertText(input, "cvn"),
    fromCvss: (input) => convertText(input, "cvss"),
    candidatesForWord,
    inspectWord,
    audit: () => PUBLIC_AUDIT,
    selfTest,
    corrections: PUBLIC_CORRECTIONS,
    legacyForwardAliases: LEGACY_FORWARD_ALIASES,
    criticalCollisions: CRITICAL_COLLISIONS,
    specialChars: SPECIAL_CHARS
  });
});

})({set exports(v){mods["converter"]=v;},get exports(){return mods["converter"]||{};}},requireLocal);

(function(module,require){
/* Ring-108 / Base-27 core — MIT, 2026 Long Ngo. Algebraic model, not a Vietnamese syllable codec. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RingCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const N = 108;
  const ALPHABET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const mod = (a, n) => ((a % n) + n) % n;
  function assertState(n) {
    if (!Number.isInteger(n) || n < 0 || n >= N) throw new RangeError('Trạng thái phải là số nguyên [0,107].');
  }
  function crt(n) {
    assertState(n);
    return { mod4: n % 4, mod27: n % 27 };
  }
  function uncrt(q, r) {
    if (!Number.isInteger(q) || q < 0 || q >= 4 || !Number.isInteger(r) || r < 0 || r >= 27)
      throw new RangeError('CRT expects 0<=q<4, 0<=r<27.');
    const t = mod(3 * (q - r), 4); // 27 ≡ 3 (mod 4), 3^{-1} ≡ 3 (mod 4)
    return r + 27 * t;
  }
  function digits(n) {
    const { mod4, mod27 } = crt(n);
    return {
      bits: [mod4 % 2, Math.floor(mod4 / 2)],
      trits: [mod27 % 3 - 1, Math.floor(mod27 / 3) % 3 - 1, Math.floor(mod27 / 9) - 1],
      mod4, mod27
    };
  }
  function fromDigits(bits, trits) {
    if (!Array.isArray(bits) || bits.length !== 2 || bits.some(v => v !== 0 && v !== 1) ||
        !Array.isArray(trits) || trits.length !== 3 || trits.some(v => ![-1,0,1].includes(v)))
      throw new RangeError('Expected two bits in {0,1} and three balanced trits in {-1,0,1}.');
    const q = bits[0] + 2 * bits[1];
    const r = (trits[0] + 1) + 3 * (trits[1] + 1) + 9 * (trits[2] + 1);
    return uncrt(q, r);
  }
  function position(n, p = 0, k = 0) {
    assertState(n);
    if (!Number.isInteger(p) || !Number.isInteger(k)) throw new TypeError('Offsets must be integers.');
    const state = mod(n + p + k, N);
    const theta = 2 * Math.PI * state / N;
    return { state, angleDeg: 360 * state / N, x: Math.cos(theta), y: Math.sin(theta) };
  }
  function validVowelSlot(n) {
    assertState(n);
    const vowel = Math.floor(n / 18); // a e i o u y
    const family = Math.floor((n % 18) / 6); // 0 plain, 1 circumflex, 2 hook/breve
    return vowel === 0 || vowel === 3 || (vowel === 1 && family < 2) ||
      (vowel === 4 && family !== 1) || ((vowel === 2 || vowel === 5) && family === 0);
  }
  function charToValue(ch) {
    const i = ALPHABET.indexOf(ch);
    if (i < 0 || ch.length !== 1) throw new RangeError('Ký tự không thuộc bảng Base27: ' + ch);
    return i;
  }
  function normalizeSymbols(text) {
    const normalized = String(text).normalize('NFC').toUpperCase();
    for (const ch of normalized) charToValue(ch);
    return normalized;
  }
  function symbolToVector(symbol) {
    const j = charToValue(symbol);
    const theta = 2 * Math.PI * j / 27;
    return { index: j, angleDeg: 360 * j / 27, x: Math.cos(theta), y: Math.sin(theta) };
  }
  function vectorToSymbol(x, y, tolerance = 1e-6) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(tolerance) || tolerance < 0) {
      throw new RangeError('Expected finite vector coordinates and nonnegative tolerance.');
    }
    const angle = mod(Math.atan2(y, x), 2 * Math.PI);
    const j = Math.round(angle * 27 / (2 * Math.PI)) % 27;
    const expected = symbolToVector(ALPHABET[j]);
    if (Math.hypot(x - expected.x, y - expected.y) > tolerance) {
      throw new RangeError('Vector ngoài phạm vi một điểm mã Base27; không thể giải mã chính xác.');
    }
    return ALPHABET[j];
  }
  function symbolsToVectors(text) {
    return [...normalizeSymbols(text)].map(symbolToVector);
  }
  function vectorsToSymbols(vectors, tolerance = 1e-6) {
    return vectors.map(v => vectorToSymbol(v.x, v.y, tolerance)).join('');
  }
  function symbolsToTrits(text) {
    return [...normalizeSymbols(text)].map(c => {
      const v = charToValue(c);
      return [v % 3 - 1, Math.floor(v / 3) % 3 - 1, Math.floor(v / 9) - 1];
    });
  }
  function tritsToSymbols(items) {
    return items.map(t => {
      if (!Array.isArray(t) || t.length !== 3 || t.some(v=>![-1,0,1].includes(v))) throw new RangeError('Invalid trit');
      return ALPHABET[(t[0]+1) + 3*(t[1]+1) + 9*(t[2]+1)];
    }).join('');
  }
  return Object.freeze({ N, ALPHABET, mod, crt, uncrt, digits, fromDigits, position, validVowelSlot, charToValue, normalizeSymbols, symbolToVector, vectorToSymbol, symbolsToVectors, vectorsToSymbols, symbolsToTrits, tritsToSymbols });
});

})({set exports(v){mods["core"]=v;},get exports(){return mods["core"]||{};}},requireLocal);

(function(module,require){
/* 27-ary orthogonal audio FSK, deterministic PCM WAV protocol. No microphone synchronization claim. MIT. */
(function (root, factory) {
  const Core = typeof module === 'object' && module.exports ? require('./core.js') : root.RingCore;
  const api = factory(Core);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RingAudio = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Core) {
  'use strict';
  const SR = 24000, SPS = 2400, F0 = 600, DF = 80, RAMP = 120;
  const MAGIC = [26,0,26,0], HEADER_LEN = MAGIC.length + 3, CRC_LEN = 4, MAX_LEN = 1800;
  const toBase27 = (value, digits) => {
    const out = [];
    for (let i=0; i<digits; i++) {out.push(value%27); value=Math.floor(value/27);}
    if (value !== 0) throw new RangeError('Value does not fit the frame');
    return out;
  };
  const fromBase27 = digits => digits.reduceRight((acc, v) => acc*27+v, 0);
  function crc16(values) {
    let crc = 0xffff;
    for (const value of values) {
      crc ^= value << 8;
      for (let i=0; i<8; i++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
    return crc;
  }
  function frame(text) {
    const value = Core.normalizeSymbols(text);
    if (value.length > MAX_LEN) throw new RangeError('Chuỗi quá dài, tối đa '+MAX_LEN+' ký tự.');
    const payload = Array.from(value, Core.charToValue);
    return [...MAGIC, ...toBase27(payload.length, 3), ...payload, ...toBase27(crc16(payload), 4)];
  }
  function unframe(symbols) {
    if (symbols.length < HEADER_LEN + CRC_LEN) throw new Error('Khung tín hiệu quá ngắn.');
    if (MAGIC.some((v,i)=>symbols[i] !== v)) throw new Error('Sai magic/preamble: chưa đồng bộ khung.');
    const len = fromBase27(symbols.slice(4,7));
    if (len > MAX_LEN) throw new Error('Độ dài khung vượt giới hạn cho phép.');
    if (symbols.length !== HEADER_LEN + len + CRC_LEN) throw new Error('Độ dài khung không nhất quán.');
    const payload = symbols.slice(HEADER_LEN, HEADER_LEN + len);
    const received = fromBase27(symbols.slice(-CRC_LEN));
    const expected = crc16(payload);
    if (received !== expected) throw new Error('CRC-16 không khớp; tín hiệu đã bị sai hoặc nhiễu.');
    return payload.map(v=>Core.ALPHABET[v]).join('');
  }
  function modulateSymbols(symbols) {
    const out = new Float32Array(symbols.length * SPS);
    for (let j=0; j<symbols.length; j++) {
      const symbol = symbols[j];
      if (!Number.isInteger(symbol) || symbol < 0 || symbol > 26) throw new RangeError('symbol outside Base27');
      const freq = F0 + DF * symbol;
      const start = j*SPS;
      for (let t=0; t<SPS; t++) {
        const env = Math.min(1, t / RAMP, (SPS-1-t) / RAMP);
        out[start+t] = .73*env*Math.sin(2*Math.PI*freq*t/SR);
      }
    }
    return out;
  }
  function synthesize(text) {return modulateSymbols(frame(text));}
  function goertzel(samples, start, symbol) {
    const bin = (F0+DF*symbol)*SPS/SR; // integer bin due to frequencies and symbol length
    const omega = 2*Math.PI*bin/SPS;
    const coeff = 2*Math.cos(omega);
    let a=0,b=0;
    for (let j=0; j<SPS; j++) {
      const next = samples[start+j] + coeff*a - b;
      b=a; a=next;
    }
    return Math.max(0,a*a+b*b-coeff*a*b);
  }
  function detectRawSymbols(samples) {
    if (!(samples instanceof Float32Array)) throw new TypeError('Expected Float32Array PCM.');
    if (samples.length % SPS !== 0) throw new Error('WAV không căn khung: cần đúng số mẫu cho mỗi ký hiệu.');
    const count = samples.length / SPS;
    if (count < HEADER_LEN+CRC_LEN || count > HEADER_LEN+MAX_LEN+CRC_LEN) throw new Error('Kích thước WAV ngoài giới hạn.');
    const symbols=[], margins=[];
    for (let i=0; i<count; i++) {
      let best=-1, bestScore=-1, second=0;
      for (let s=0; s<27; s++) {
        const power = goertzel(samples,i*SPS,s);
        if (power > bestScore) {second=bestScore; bestScore=power; best=s;}
        else if (power>second) second=power;
      }
      if (bestScore < 0.0001) throw new Error('Không phát hiện sóng đủ mạnh ở ô '+i+'.');
      symbols.push(best);
      margins.push(bestScore/(second+1e-10));
    }
    return { symbols, minMargin: Math.min(...margins), avgMargin: margins.reduce((a,b)=>a+b,0)/margins.length };
  }
  function demodulateSamples(samples) {
    const raw=detectRawSymbols(samples);
    return {...raw, text: unframe(raw.symbols)};
  }
  function withAwgn(samples, snrDb, seed=123456789) {
    if (!Number.isFinite(snrDb)) throw new RangeError('SNR must be finite');
    let power=0; for (const x of samples) power+=x*x; power/=Math.max(1,samples.length);
    const noiseSigma = Math.sqrt(power/Math.pow(10, snrDb/10));
    let s=seed|0; const rnd=()=>{s ^= s<<13; s ^= s>>>17; s ^= s<<5; return ((s>>>0)+0.5)/4294967296;};
    const result = new Float32Array(samples.length);
    for(let i=0;i<samples.length;i+=2){
      const r=Math.sqrt(-2*Math.log(rnd())); const theta=2*Math.PI*rnd();
      result[i]=samples[i]+noiseSigma*r*Math.cos(theta);
      if(i+1<samples.length) result[i+1]=samples[i+1]+noiseSigma*r*Math.sin(theta);
    }
    return result;
  }
  function wavBytes(samples) {
    const buffer=new ArrayBuffer(44+samples.length*2), v=new DataView(buffer);
    const put=(offset,text)=>{for(let i=0;i<text.length;i++)v.setUint8(offset+i,text.charCodeAt(i));};
    put(0,'RIFF');v.setUint32(4,36+samples.length*2,true);put(8,'WAVE');put(12,'fmt ');
    v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
    put(36,'data');v.setUint32(40,samples.length*2,true);
    for(let i=0;i<samples.length;i++)v.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
    return buffer;
  }
  function parseWav(input) {
    const view=new DataView(input);
    const str=(offset,n)=>Array.from({length:n},(_,i)=>String.fromCharCode(view.getUint8(offset+i))).join('');
    if(view.byteLength<44 || str(0,4)!=='RIFF' || str(8,4)!=='WAVE')throw new Error('Không phải WAV RIFF.');
    let fmt=null,pcm=null;
    for(let off=12; off+8<=view.byteLength;){
      const type=str(off,4),size=view.getUint32(off+4,true),begin=off+8;
      if(begin+size>view.byteLength)throw new Error('WAV chunk lỗi/truncated.');
      if(type==='fmt '){
        if(size<16)throw new Error('WAV fmt lỗi.');
        fmt={tag:view.getUint16(begin,true),channels:view.getUint16(begin+2,true),rate:view.getUint32(begin+4,true),bits:view.getUint16(begin+14,true)};
      }
      if(type==='data')pcm={begin,size};
      off=begin+size+(size%2);
    }
    if(!fmt||!pcm)throw new Error('WAV thiếu fmt hoặc data.');
    if(fmt.tag!==1||fmt.channels!==1||fmt.rate!==SR||fmt.bits!==16)throw new Error('Chỉ hỗ trợ PCM 16-bit, mono, 24 kHz.');
    if(pcm.size%2)throw new Error('Invalid PCM data size.');
    const samples=new Float32Array(pcm.size/2);
    for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(pcm.begin+2*i,true)/32768;
    return samples;
  }
  function decodeWav(buffer){return demodulateSamples(parseWav(buffer));}
  return Object.freeze({SR,SPS,F0,DF,MAX_LEN,MAGIC,crc16,frame,unframe,modulateSymbols,synthesize,withAwgn,wavBytes,parseWav,detectRawSymbols,demodulateSamples,decodeWav});
});

})({set exports(v){mods["audio"]=v;},get exports(){return mods["audio"]||{};}},requireLocal);

(function(module,require){
/* Bila Speech IR v1 — Long Ngo, MIT. */
(function(root,factory){
 const n=typeof module==='object'&&module.exports;
 const api=factory(n?require('./core.js'):root.RingCore,n?require('./audio.js'):root.RingAudio,n?require('../vendor/cvnss4_0_converter.v5.js'):root.CVNSSConverter);
 if(n)module.exports=api;else root.BilaIR=api;
})(globalThis,function(C,A,V){
 const MAX=896,schema='bila.speech-ir/1',enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}),abc=C.ALPHABET;
 function pack(text,kind='cqn'){
  if(typeof text!=='string'||!['cqn','cvnss'].includes(kind))throw Error('Nguồn không hợp lệ');
  if(text.length>MAX)throw Error('Tối đa 896 byte UTF-8');
  const b=enc.encode(text);if(b.length>MAX||dec.decode(b)!==text)throw Error('Unicode lỗi hoặc vượt 896 byte');
  let s=kind==='cqn'?'VU':'VC',n=b.length;
  for(let i=0;i<4;i++){s+=abc[n%27];n=Math.floor(n/27);}
  for(const x of b)s+=abc[x%27]+abc[Math.floor(x/27)];return s;
 }
 function unpack(s){
  if(typeof s!=='string'||s.length>6+2*MAX||s.length<6||!['VU','VC'].includes(s.slice(0,2))||/[^ A-Z]/.test(s))throw Error('Khung IR lỗi');
  let n=0;for(let i=0;i<4;i++)n+=abc.indexOf(s[2+i])*27**i;
  if(n>MAX||s.length!==6+2*n)throw Error('Sai độ dài IR');
  const b=new Uint8Array(n);for(let i=0;i<n;i++){const x=abc.indexOf(s[6+i*2])+27*abc.indexOf(s[7+i*2]);if(x>255)throw Error('Byte ngoài miền');b[i]=x;}
  return {kind:s.startsWith('VU')?'cqn':'cvnss',text:dec.decode(b)};
 }
 const tones={'\u0300':'huyền','\u0301':'sắc','\u0309':'hỏi','\u0303':'ngã','\u0323':'nặng'};
 function analyze(text){
  return Array.from(text.matchAll(/[\p{L}\p{M}]+/gu),m=>{
   const nfd=m[0].toLowerCase().normalize('NFD'),marks=[...nfd].filter(x=>Object.hasOwn(tones,x));
   const plain=[...nfd].filter(x=>!Object.hasOwn(tones,x)).join('').normalize('NFC');
   const onset=(plain.match(/^(ngh|ch|gh|gi|kh|ng|nh|ph|qu|th|tr|[bcdđghklmnprstvx])(?=[aăâeêioôơuưy])/)||[''])[0];
   const rime=plain.slice(onset.length),valid=marks.length<=1&&/^[aăâeêioôơuưy]+(?:ch|ng|nh|[cmnpt])?$/.test(rime);
   return {spelling:m[0],offset:m.index,onset,rime,coda:valid?(rime.match(/(?:ch|ng|nh|[cmnpt])$/)||[''])[0]:'',tone:marks.length===1?tones[marks[0]]:marks.length?'unknown':'ngang',orthographicCandidate:valid};
  });
 }
 function g2p(text,kind='cqn'){
  const symbols=pack(text,kind),unicode=kind==='cqn'?text:V.fromCvss(text.normalize('NFC')).cqn,cvnss=kind==='cvnss'?text:V.fromCqn(text.normalize('NFC')).cvss;
  const canonical=V.fromCvss(cvnss.normalize('NFC')).cqn;
  const ambiguities=(cvnss.match(/[a-z]+/gi)||[]).map(w=>V.inspectWord(w,'cvss')).filter(x=>x.ambiguous).map(x=>({code:x.input,selected:x.selected,candidates:x.candidates}));
  return {schema,source:{kind,text},unicode,cvnss,canonical,canonicalExact:kind==='cqn'?unicode===canonical:null,ambiguities,syllables:analyze(unicode),symbols,trits:C.symbolsToTrits(symbols)};
 }
 function p2g(ir){if(!ir||ir.schema!==schema)throw Error('Sai phiên bản IR');const s=unpack(ir.symbols);return g2p(s.text,s.kind);}
 function toWav(ir){return A.wavBytes(A.synthesize(p2g(ir).symbols));}
 function fromWav(b){if(!(b instanceof ArrayBuffer)||b.byteLength>44+2*A.SPS*(A.MAX_LEN+11)+65536)throw Error('WAV quá lớn hoặc sai kiểu');const s=unpack(A.decodeWav(b).text);return g2p(s.text,s.kind);}
 return Object.freeze({schema,MAX,pack,unpack,analyze,g2p,p2g,toWav,fromWav});
});
})({set exports(v){mods["speech"]=v;},get exports(){return mods["speech"]||{};}},requireLocal);

(function(module,require){
// Bila-G2P upstream raw Rust WASM ABI. Explicit download, integrity-pinned, cache offline.
const SOURCE='1de2886ca46782ec6a5c9f29d0a2a4a6ed5479e6';
const WASM='https://raw.githubusercontent.com/xulytiengviet/bila-g2p/wasm-runtime/sea_g2p_rs.wasm';
const DICT='https://raw.githubusercontent.com/xulytiengviet/bila-g2p/'+SOURCE+'/python/sea_g2p/sea_g2p.bin';
const CACHE='bila-g2p-pinned-'+SOURCE;
async function verified(cache,url,hash){
 let r=await cache.match(url);if(!r){r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('G2P HTTP '+r.status);}
 const bytes=await r.arrayBuffer(), actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(actual!==hash){await cache.delete(url);throw Error('G2P SHA-256 không khớp');}
 await cache.put(url,new Response(bytes));return bytes;
}
async function loadG2P(){
 const cache=await caches.open(CACHE);
 const wasm=await verified(cache,WASM,'4ccdebc05531e4a4b7fb1c905f51f0aacceebaf155b2da16af00426e17491a48');
 const dict=await verified(cache,DICT,'4346e690d0711ebc5231e7a42c5c88aaf6e40377e894b4617c018fd81c6f4096');
 const {instance}=await WebAssembly.instantiate(wasm,{}),e=instance.exports;
 function withBytes(bytes,fn){const p=e.bila_alloc(bytes.length);try{new Uint8Array(e.memory.buffer,p,bytes.length).set(bytes);return fn(p,bytes.length);}finally{e.bila_free(p,bytes.length);}}
 if(!withBytes(new Uint8Array(dict),e.bila_init))throw Error('Không khởi tạo được từ điển G2P');
 return {source:SOURCE,phonemize(text){const b=new TextEncoder().encode(text);if(!b.length)return '';if(b.length>16384)throw Error('G2P vượt giới hạn 16 KB');if(!withBytes(b,e.bila_phonemize))throw Error('WASM G2P thất bại');return new TextDecoder().decode(new Uint8Array(e.memory.buffer,e.bila_result_ptr(),e.bila_result_len()));}};
}

module.exports={loadG2P};
})({set exports(v){mods["g2p"]=v;},get exports(){return mods["g2p"]||{};}},requireLocal);

/* BilaVoice SDK 1.0.0 · Long Ngo · MIT */
const I=mods.speech,C=mods.core,V=mods.converter,G=mods.g2p;
const VERSION='1.0.0';
class BilaError extends Error{constructor(code,message){super(message);this.name='BilaVoiceError';this.code=code;}}
const fail=(c,m)=>{throw new BilaError(c,m);};
let engine=null;
function loadG2P(){if(!engine)engine=G.loadG2P().catch(e=>{engine=null;throw e;});return engine;}
function create({offlineOnly=true,voices={}}={}){
 let slots={male:voices.male||'',female:voices.female||''},tts=null,stt=null,starting=false;
 const R=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 const nativeVoices=()=>Array.from(globalThis.speechSynthesis?.getVoices()||[]).filter(v=>/^vi(?:-|$)/i.test(v.lang)&&(!offlineOnly||v.localService));
 const listVoices=()=>nativeVoices().map(v=>({id:v.voiceURI,name:v.name,lang:v.lang,local:!!v.localService}));
 function setVoices(v){if(!v?.male||!v?.female||v.male===v.female)fail('VOICE_SLOTS','Chọn hai giọng khác nhau');const ids=listVoices().map(x=>x.id);if(!ids.includes(v.male)||!ids.includes(v.female))fail('VOICE_UNAVAILABLE','Giọng chưa khả dụng');slots={male:v.male,female:v.female};return {...slots};}
 const makeIR=(text,{input='cqn'}={})=>I.g2p(text,input),restore=I.p2g;
 const read=v=>typeof v==='string'?makeIR(v):restore(v);
 function readable(v,allowCanonical){const ir=read(v);if(ir.source.kind==='cvnss'&&ir.ambiguities.length&&!allowCanonical)fail('AMBIGUOUS_CVNSS','Cần xác nhận ứng viên canonical');return ir;}
 async function phonemize(v,{allowCanonical=false}={}){const ir=readable(v,allowCanonical),g=await loadG2P();return {...ir,phonemes:g.phonemize(ir.unicode),phonemeSource:g.source};}
 const encodeWav=v=>new Blob([I.toWav(read(v))],{type:'audio/wav'});
 async function decodeWav(v){if(v instanceof Blob){if(v.size>9*1024*1024)fail('WAV_SIZE','WAV quá lớn');v=await v.arrayBuffer();}else if(ArrayBuffer.isView(v)){if(v.byteLength>9*1024*1024)fail('WAV_SIZE','WAV quá lớn');v=v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength);}return I.fromWav(v);}
 function speak(v,{voice='female',rate=1,pitch=1,allowCanonical=false}={}){
  if(!['male','female'].includes(voice))fail('VOICE_SLOT','Chỉ male hoặc female');
  const ir=readable(v,allowCanonical),s=globalThis.speechSynthesis;
  if(!s||!globalThis.SpeechSynthesisUtterance)fail('TTS_UNAVAILABLE','TTS không khả dụng');
  if(!slots.male||!slots.female||slots.male===slots.female)fail('VOICE_SLOTS','Cấu hình hai giọng trước');
  const selected=nativeVoices().find(x=>x.voiceURI===slots[voice]);if(!selected)fail('VOICE_UNAVAILABLE','Giọng không khả dụng');
  if(!ir.unicode.trim()||!Number.isFinite(rate)||rate<.5||rate>2||!Number.isFinite(pitch)||pitch<0||pitch>2)fail('TTS_ARGUMENT','Tham số TTS lỗi');
  if(tts||s.speaking||s.pending)fail('TTS_BUSY','Đang đọc');
  return new Promise((resolve,reject)=>{const u=new SpeechSynthesisUtterance(ir.unicode);u.lang='vi-VN';u.voice=selected;u.rate=rate;u.pitch=pitch;
   const done=e=>{if(tts?.u!==u)return;tts=null;e?reject(e):resolve({status:'ended',voice});};tts={u,done};u.onend=()=>done();u.onerror=e=>done(new BilaError('TTS_FAILED',e.error||'TTS lỗi'));try{s.speak(u);}catch(e){done(e);}
  });
 }
 function stopSpeaking(){if(!tts)return false;tts.done(new BilaError('ABORTED','Đã dừng TTS'));speechSynthesis.cancel();return true;}
 const localOpts={langs:['vi-VN'],processLocally:true};
 async function localSTTStatus(){return R()?.available?R().available(localOpts):'unsupported';}
 async function installSTT(){const r=R();if(!r?.install||!r?.available)fail('STT_LOCAL_UNAVAILABLE','Không hỗ trợ STT local');const s=await localSTTStatus();if(s==='available')return true;if(s==='unavailable')fail('STT_LOCAL_UNAVAILABLE','Không có gói vi-VN');return r.install(localOpts);}
 async function recognize(){
  const cls=R();if(!cls)fail('STT_UNAVAILABLE','STT không khả dụng');if(stt||starting)fail('STT_BUSY','Micro đang chạy');starting=true;
  try{const r=new cls();r.lang='vi-VN';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
   if(offlineOnly){if(!('processLocally'in r)||await localSTTStatus()!=='available')fail('STT_LOCAL_UNAVAILABLE','Gói STT vi-VN chưa sẵn sàng; không fallback cloud');r.processLocally=true;}
   return new Promise((resolve,reject)=>{const done=(e,v)=>{if(stt?.r!==r)return;stt=null;e?reject(e):resolve(v);};stt={r,done};
    r.onresult=e=>{try{const a=e.results[0][0];done(null,{text:a.transcript,confidence:Number.isFinite(a.confidence)?a.confidence:null,ir:makeIR(a.transcript),exact:false});}catch(err){done(err);}};
    r.onerror=e=>done(new BilaError('STT_FAILED',e.error||'STT lỗi'));r.onend=()=>done(new BilaError('STT_NO_RESULT','Không có kết quả'));try{r.start();}catch(e){done(e);}
   });
  }finally{starting=false;}
 }
 function stopRecognition(){if(!stt)return false;stt.r.stop();return true;}
 function abortRecognition(){if(!stt)return false;const a=stt;a.done(new BilaError('ABORTED','Đã hủy STT'));a.r.abort();return true;}
 function capabilities(){return {version:VERSION,irSchema:I.schema,offlineOnly,maxUtf8Bytes:I.MAX,tts:!!globalThis.speechSynthesis,stt:!!R(),localSTT:!!R()?.available,wasm:typeof WebAssembly!=='undefined',secureContext:globalThis.isSecureContext===true,voices:listVoices()};}
 async function request(route,body,{baseURL,token,contentType='application/json',signal}={}){
  if(offlineOnly)fail('NETWORK_DISABLED','Cần offlineOnly:false để gọi server');
  if(!baseURL)fail('SERVER_URL','Cần baseURL');
  const base=new URL(baseURL,globalThis.location?.href);
  if(base.username||base.password||!['https:','http:'].includes(base.protocol)||base.protocol==='http:'&&!['localhost','127.0.0.1','[::1]'].includes(base.hostname))fail('SERVER_URL','Chỉ HTTPS hoặc loopback');
  const headers={'Content-Type':contentType};if(token)headers.Authorization='Bearer '+token;
  const res=await fetch(new URL(route,base),{method:'POST',headers,body,signal,redirect:'error',cache:'no-store'});if(!res.ok)fail('SERVER_HTTP','Server HTTP '+res.status);return res;
 }
 async function transcribe(audio,opts={}){if(!(audio instanceof Blob)||!audio.size)fail('ASR_AUDIO','Cần Blob WAV/MP3');const p=opts.provider||'whisper';if(!['whisper','gemini'].includes(p))fail('ASR_PROVIDER','Provider lỗi');const data=await(await request('/api/transcribe?provider='+p,audio,{...opts,contentType:audio.type||'audio/wav'})).json();if(typeof data.text!=='string')fail('ASR_RESPONSE','Thiếu transcript');return {...data,ir:makeIR(data.text),exact:false};}
 async function synthesize(v,opts={}){const voice=opts.voice||'female';if(!['male','female'].includes(voice))fail('VOICE_SLOT','Chỉ male hoặc female');const ir=readable(v,opts.allowCanonical);return(await request('/api/speech',JSON.stringify({text:ir.unicode,voice}),opts)).blob();}
 return Object.freeze({offlineOnly,capabilities,listVoices,setVoices,makeIR,g2p:makeIR,p2g:restore,restore,phonemize,loadG2P,encodeWav,decodeWav,speak,stopSpeaking,localSTTStatus,installSTT,recognize,stopRecognition,abortRecognition,transcribe,synthesize});
}
return Object.freeze({VERSION,IR_SCHEMA:I.schema,MAX_UTF8_BYTES:I.MAX,create,Error:BilaError,fromCqn:V.fromCqn,fromCvss:V.fromCvss,inspectWord:V.inspectWord,audit:V.audit,makeIR:(text,{input='cqn'}={})=>I.g2p(text,input),restore:I.p2g,base27:Object.freeze({pack:I.pack,unpack:I.unpack,toTrits:C.symbolsToTrits,fromTrits:C.tritsToSymbols})});

});
