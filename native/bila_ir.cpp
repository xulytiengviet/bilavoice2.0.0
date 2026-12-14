#include "bila_ir.h"
namespace{
constexpr size_t M=896;
constexpr char A[]=" ABCDEFGHIJKLMNOPQRSTUVWXYZ";
int val(char x){return x==' '?0:x>='A'&&x<='Z'?x-'A'+1:-1;}
bool utf8(const uint8_t* p,size_t n){
 for(size_t i=0;i<n;){unsigned a=p[i++],cp=0,k=0,min=0;if(a<128)continue;
 if(a>=0xc2&&a<=0xdf){cp=a&31;k=1;min=128;}else if(a>=0xe0&&a<=0xef){cp=a&15;k=2;min=2048;}else if(a>=0xf0&&a<=0xf4){cp=a&7;k=3;min=65536;}else return false;
 if(k>n-i)return false;while(k--){unsigned b=p[i++];if((b&192)!=128)return false;cp=(cp<<6)|(b&63);}
 if(cp<min||cp>0x10ffff||(cp>=0xd800&&cp<=0xdfff))return false;}return true;
}}
extern "C" int bv_pack(const uint8_t* p,size_t n,int kind,char* o,size_t cap){
 if(n>M||(!p&&n)||(kind!=0&&kind!=1)||!utf8(p,n))return -1;
 if(!o||cap<6+2*n)return -2;o[0]='V';o[1]=kind?'C':'U';size_t l=n;
 for(int i=0;i<4;i++){o[2+i]=A[l%27];l/=27;}
 for(size_t i=0;i<n;i++){o[6+2*i]=A[p[i]%27];o[7+2*i]=A[p[i]/27];}return static_cast<int>(6+2*n);
}
extern "C" int bv_unpack(const char* p,size_t len,uint8_t* o,size_t cap,int* kind){
 if(!p||!kind||len<6||len>6+2*M||p[0]!='V'||(p[1]!='U'&&p[1]!='C'))return -1;
 size_t n=0,k=1;for(int i=0;i<4;i++){int x=val(p[2+i]);if(x<0)return -1;n+=x*k;k*=27;}
 if(n>M||len!=6+2*n)return -1;uint8_t tmp[M];
 for(size_t i=0;i<n;i++){int a=val(p[6+2*i]),b=val(p[7+2*i]);if(a<0||b<0||a+27*b>255)return -1;tmp[i]=static_cast<uint8_t>(a+27*b);}
 if(!utf8(tmp,n))return -1;if((!o&&n)||cap<n)return -2;
 for(size_t i=0;i<n;i++)o[i]=tmp[i];*kind=p[1]=='C';return static_cast<int>(n);
}
extern "C" int bv_trits(const char* p,size_t n,int8_t* o,size_t cap){
 if((!p&&n)||n>6+2*M)return -1;for(size_t i=0;i<n;i++)if(val(p[i])<0)return -1;
 if((!o&&n)||cap<n*3)return -2;for(size_t i=0;i<n;i++){int x=val(p[i]);for(int j=0;j<3;j++){o[i*3+j]=static_cast<int8_t>(x%3-1);x/=3;}}return static_cast<int>(n*3);
}