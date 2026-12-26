# Third-party notices

Bloodroot contains work by others. Each part is listed with where it is, who made it and its license. "The built files" are `bloodroot.wasm`, `bloodroot.js` and `bloodroot.html` in `dist/`.

- **Bellota Text**, the letters of the page, cut down to the characters it needs: `web/page/bellota-400.woff2`, `web/page/bellota-700.woff2` and `dist/bloodroot.html`. https://github.com/kemie/Bellota-Font
  Copyright 2019 The Bellota Project Authors. SIL Open Font License 1.1, whole in `web/page/OFL.txt`. No font name is reserved.
- **Blood**, library and runtime code compiled into the built files. https://github.com/anomalyco/blood
  Copyright (c) 2026 Anomaly. MIT License.
- **musl**, from which Blood's runtime has its remainder of two floating-point numbers, in the built files. https://musl.libc.org/
  Copyright (c) 2005-2020 Rich Felker, et al. MIT License.
- **FDLIBM**, the arctangent in Blood's library, in the built files. https://www.netlib.org/fdlibm/
  Copyright (C) 1993 by Sun Microsystems, Inc. FDLIBM notice.
- **Hash without Sine**, in `medium/seam.blood`, `view/world.blood` and the built files. https://www.shadertoy.com/view/4djSRW
  Copyright (c) 2014 David Hoskins. MIT License.
- **PCG**, the step and the mixing in `growth/chance.blood`, in the built files. `dice` in `body/forces.blood` and `body/luck.blood` is pcg3d, which Mark Jarzynski and Marc Olano made from it for "Hash Functions for GPU Rendering". https://www.pcg-random.org/ and https://jcgt.org/published/0009/03/02/
  Copyright (c) 2014-2017 Melissa O'Neill and PCG Project contributors. MIT License.
- **xxHash**, the last mixing step, as `mixed` in `medium/grain.blood`, and two of its prime numbers in `growth/noise.blood`, in the built files. https://github.com/Cyan4973/xxHash
  Copyright (c) 2012-2021 Yann Collet. BSD 2-Clause License.

## MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## BSD 2-Clause License (xxHash)

All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

## FDLIBM notice

Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.

Developed at SunPro, a Sun Microsystems, Inc. business.
Permission to use, copy, modify, and distribute this software is freely granted, provided that this notice is preserved.
