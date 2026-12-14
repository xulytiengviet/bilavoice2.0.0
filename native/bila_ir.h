#pragma once
#include <stddef.h>
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
/* Returns length or -1 invalid, -2 insufficient capacity. Nonoverlapping buffers. */
int bv_pack(const uint8_t*,size_t,int,char*,size_t);
int bv_unpack(const char*,size_t,uint8_t*,size_t,int*);
int bv_trits(const char*,size_t,int8_t*,size_t);
#ifdef __cplusplus
}
#endif
