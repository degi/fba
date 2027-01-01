const HUF_ENCBITS = 16;
const HUF_DECBITS = 14;
const HUF_ENCSIZE = (1 << HUF_ENCBITS) + 1;
const HUF_DECSIZE = 1 << HUF_DECBITS;
const HUF_DECMASK = HUF_DECSIZE - 1;
const SHORT_ZEROCODE_RUN = 59;
const LONG_ZEROCODE_RUN = 63;
const SHORTEST_LONG_RUN = 2 + LONG_ZEROCODE_RUN - SHORT_ZEROCODE_RUN;

const ZIGZAG = [
    0, 1, 8, 16, 9, 2, 3, 10,
    17, 24, 32, 25, 18, 11, 4, 5,
    12, 19, 26, 33, 40, 48, 41, 34,
    27, 20, 13, 6, 7, 14, 21, 28,
    35, 42, 49, 56, 57, 50, 43, 36,
    29, 22, 15, 23, 30, 37, 44, 51,
    58, 59, 52, 45, 38, 31, 39, 46,
    53, 60, 61, 54, 47, 55, 62, 63,
];

const DCT_A = 0.5 * Math.cos((Math.PI * 4) / 16);
const DCT_B = 0.5 * Math.cos((Math.PI * 2) / 16);
const DCT_C = 0.5 * Math.cos((Math.PI * 6) / 16);
const DCT_D = 0.5 * Math.cos((Math.PI * 1) / 16);
const DCT_E = 0.5 * Math.cos((Math.PI * 3) / 16);
const DCT_F = 0.5 * Math.cos((Math.PI * 5) / 16);
const DCT_G = 0.5 * Math.cos((Math.PI * 7) / 16);

const packedCache = new Map();
const reliefCache = new Map();
const rgbaCache = new Map();

/**
 * Loads a DWAA-compressed half-float OpenEXR image (3-channel RGB or
 * single-channel Y) and returns cached RGBA bytes (alpha = 255) suitable
 * for Babylon.js RawTexture.
 */
export function loadDwaaExrRGBA(exrUrl) {
    let cached = rgbaCache.get(exrUrl);
    if (!cached) {
        cached = (async () => {
            const response = await fetch(exrUrl);
            if (!response.ok) {
                throw new Error(`Failed to fetch EXR (${response.status}): ${exrUrl}`);
            }
            const exrBuffer = await response.arrayBuffer();
            const { width, height, rgbBytes } = await decodeDwaaExrRgb(exrBuffer);
            const pixelCount = width * height;
            const rgbaBytes = new Uint8Array(pixelCount * 4);
            for (let i = 0; i < pixelCount; i++) {
                const rgbOffset = i * 3;
                const rgbaOffset = i * 4;
                rgbaBytes[rgbaOffset] = rgbBytes[rgbOffset];
                rgbaBytes[rgbaOffset + 1] = rgbBytes[rgbOffset + 1];
                rgbaBytes[rgbaOffset + 2] = rgbBytes[rgbOffset + 2];
                rgbaBytes[rgbaOffset + 3] = 255;
            }
            return { width, height, data: rgbaBytes };
        })();
        cached.catch(() => {
            rgbaCache.delete(exrUrl);
        });
        rgbaCache.set(exrUrl, cached);
    }
    return cached;
}

/**
 * Loads a DWAA-compressed OpenEXR normal map and a grayscale displacement PNG,
 * returning:
 * - `normalData`: RGBA tangent-space normal map combining the EXR normal with
 *   a Sobel gradient derived from the displacement map so macro/medium relief
 *   stays crisp even at steeper viewing angles and mip levels (height in alpha).
 * - `aoData`: RGBA grayscale ambient occlusion map derived from the
 *   displacement map to darken crevices and pits naturally under IBL/sunlight.
 */
export function loadReliefMaps(normalExrUrl, displacementUrl, options = {}) {
    const heightNormalStrength = options.heightNormalStrength ?? 3.5;
    const aoContrast = options.aoContrast ?? 1.45;
    const cacheKey = `${normalExrUrl}|${displacementUrl}|${heightNormalStrength}|${aoContrast}`;
    let cached = reliefCache.get(cacheKey);
    if (!cached) {
        cached = (async () => {
            const [normalResponse, displacementData] = await Promise.all([
                fetch(normalExrUrl),
                loadGrayscaleImageBytes(displacementUrl),
            ]);
            if (!normalResponse.ok) {
                throw new Error(`Failed to fetch EXR normal map (${normalResponse.status}): ${normalExrUrl}`);
            }
            const exrBuffer = await normalResponse.arrayBuffer();
            const { width, height, rgbBytes } = await decodeDwaaExrRgb(exrBuffer);
            const pixelCount = width * height;
            const heights = new Float32Array(pixelCount);
            const hasMatchingHeight = displacementData.width === width && displacementData.height === height;
            let hSum = 0;
            for (let i = 0; i < pixelCount; i++) {
                let rawH;
                if (hasMatchingHeight) {
                    rawH = displacementData.values[i] / 255;
                }
                else {
                    const x = i % width;
                    const y = (i / width) | 0;
                    const sx = Math.min(displacementData.width - 1, Math.floor((x * displacementData.width) / width));
                    const sy = Math.min(displacementData.height - 1, Math.floor((y * displacementData.height) / height));
                    rawH = displacementData.values[sy * displacementData.width + sx] / 255;
                }
                heights[i] = rawH;
                hSum += rawH;
            }
            const hMean = hSum / pixelCount;
            let hVar = 0;
            for (let i = 0; i < pixelCount; i++) {
                const d = heights[i] - hMean;
                hVar += d * d;
            }
            const hStd = Math.max(0.05, Math.sqrt(hVar / pixelCount));

            const normalData = new Uint8Array(pixelCount * 4);
            const aoData = new Uint8Array(pixelCount * 4);
            for (let y = 0; y < height; y++) {
                const yU1 = (y - 1 + height) % height;
                const yD1 = (y + 1) % height;
                const yU3 = (y - 3 + height) % height;
                const yD3 = (y + 3) % height;
                for (let x = 0; x < width; x++) {
                    const xL1 = (x - 1 + width) % width;
                    const xR1 = (x + 1) % width;
                    const xL3 = (x - 3 + width) % width;
                    const xR3 = (x + 3) % width;
                    const i = y * width + x;

                    // Multi-scale derivative from displacement map (fine + medium lumps).
                    const fineDx = heights[y * width + xR1] - heights[y * width + xL1];
                    const fineDy = heights[yU1 * width + x] - heights[yD1 * width + x];
                    const medDx = heights[y * width + xR3] - heights[y * width + xL3];
                    const medDy = heights[yU3 * width + x] - heights[yD3 * width + x];
                    const dhx = (fineDx * 0.55 + medDx * 0.45) * heightNormalStrength;
                    const dhy = (fineDy * 0.55 + medDy * 0.45) * heightNormalStrength;

                    const rgbOffset = i * 3;
                    const exrNx = (rgbBytes[rgbOffset] / 255) * 2 - 1;
                    const exrNy = (rgbBytes[rgbOffset + 1] / 255) * 2 - 1;
                    const exrNz = Math.max(0.05, (rgbBytes[rgbOffset + 2] / 255) * 2 - 1);

                    // Reoriented blend of EXR tangent normal with height-derived normal.
                    let nx = exrNx - dhx;
                    let ny = exrNy - dhy;
                    let nz = exrNz;
                    const invLen = 1 / Math.hypot(nx, ny, nz);
                    nx *= invLen;
                    ny *= invLen;
                    nz *= invLen;

                    const rgbaOffset = i * 4;
                    normalData[rgbaOffset] = clampByte((nx * 0.5 + 0.5) * 255);
                    normalData[rgbaOffset + 1] = clampByte((ny * 0.5 + 0.5) * 255);
                    normalData[rgbaOffset + 2] = clampByte((nz * 0.5 + 0.5) * 255);
                    normalData[rgbaOffset + 3] = clampByte(heights[i] * 255);

                    // Height-based crevice AO: low pits darken strongly, raised ridges stay bright.
                    const normH = (heights[i] - hMean) / hStd;
                    const ao = Math.max(0.32, Math.min(1.0, 0.78 + normH * 0.22 * aoContrast));
                    const aoByte = clampByte(ao * 255);
                    aoData[rgbaOffset] = aoByte;
                    aoData[rgbaOffset + 1] = aoByte;
                    aoData[rgbaOffset + 2] = aoByte;
                    aoData[rgbaOffset + 3] = 255;
                }
            }
            return { width, height, normalData, aoData };
        })();
        cached.catch(() => {
            reliefCache.delete(cacheKey);
        });
        reliefCache.set(cacheKey, cached);
    }
    return cached;
}

/**
 * Loads a DWAA-compressed 3-channel half-float OpenEXR normal map and packs
 * a matching grayscale displacement/height image into the alpha channel for
 * Babylon.js PBR parallax occlusion mapping. Results are cached by URL pair.
 */
export function loadNormalAndHeightRGBA(normalExrUrl, displacementUrl) {
    const cacheKey = `${normalExrUrl}|${displacementUrl}`;
    let cached = packedCache.get(cacheKey);
    if (!cached) {
        cached = (async () => {
            const [normalResponse, displacementData] = await Promise.all([
                fetch(normalExrUrl),
                loadGrayscaleImageBytes(displacementUrl),
            ]);
            if (!normalResponse.ok) {
                throw new Error(`Failed to fetch EXR normal map (${normalResponse.status}): ${normalExrUrl}`);
            }
            const exrBuffer = await normalResponse.arrayBuffer();
            const { width, height, rgbBytes } = await decodeDwaaExrRgb(exrBuffer);
            const pixelCount = width * height;
            const rgbaBytes = new Uint8Array(pixelCount * 4);
            const hasMatchingHeight = displacementData.width === width && displacementData.height === height;
            for (let i = 0; i < pixelCount; i++) {
                const rgbOffset = i * 3;
                const rgbaOffset = i * 4;
                rgbaBytes[rgbaOffset] = rgbBytes[rgbOffset];
                rgbaBytes[rgbaOffset + 1] = rgbBytes[rgbOffset + 1];
                rgbaBytes[rgbaOffset + 2] = rgbBytes[rgbOffset + 2];
                if (hasMatchingHeight) {
                    rgbaBytes[rgbaOffset + 3] = displacementData.values[i];
                }
                else {
                    const x = i % width;
                    const y = (i / width) | 0;
                    const sx = Math.min(displacementData.width - 1, Math.floor((x * displacementData.width) / width));
                    const sy = Math.min(displacementData.height - 1, Math.floor((y * displacementData.height) / height));
                    rgbaBytes[rgbaOffset + 3] = displacementData.values[sy * displacementData.width + sx];
                }
            }
            return { width, height, data: rgbaBytes };
        })();
        cached.catch(() => {
            packedCache.delete(cacheKey);
        });
        packedCache.set(cacheKey, cached);
    }
    return cached;
}

/**
 * Decodes a DWAA-compressed half-float scanline OpenEXR buffer (3-channel R/G/B
 * or single-channel Y) into 8-bit RGB bytes ordered top-to-bottom.
 */
async function decodeDwaaExrRgb(arrayBuffer) {
    const arr = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    if (dv.getUint32(0, true) !== 20000630) {
        throw new Error("Invalid OpenEXR magic header.");
    }
    const header = parseExrHeader(arr, dv);
    if (header.compression !== 8) {
        throw new Error(`Expected DWAA compression (8), got ${header.compression}.`);
    }
    const width = header.dataWindow.xMax - header.dataWindow.xMin + 1;
    const height = header.dataWindow.yMax - header.dataWindow.yMin + 1;
    const hasRgb = header.channels.includes("R") && header.channels.includes("G") && header.channels.includes("B");
    const isGrayscaleY = !hasRgb && header.channels.length === 1 && header.channels[0] === "Y";
    if (!hasRgb && !isGrayscaleY) {
        throw new Error(`Expected EXR R, G, B or single Y channel, got [${header.channels.join(", ")}].`);
    }
    const activeChannels = isGrayscaleY ? 1 : 3;
    const scanlinesPerBlock = 32;
    const blockRowsTotal = Math.ceil(height / scanlinesPerBlock);
    let offsetPos = header.offsetTableStart;
    const blockOffsets = new Array(blockRowsTotal);
    for (let b = 0; b < blockRowsTotal; b++) {
        blockOffsets[b] = Number(dv.getBigInt64(offsetPos, true));
        offsetPos += 8;
    }

    const numBlocksX = Math.ceil(width / 8);
    const rgbBytes = new Uint8Array(width * height * 3);
    const dctBlock = new Float32Array(64);
    const rawBlock = new Float32Array(64);

    for (let blockIdx = 0; blockIdx < blockRowsTotal; blockIdx++) {
        const chunkOffset = blockOffsets[blockIdx];
        const lineNo = dv.getInt32(chunkOffset, true) - header.dataWindow.yMin;
        const blockHeight = Math.min(scanlinesPerBlock, height - lineNo);
        const numBlocksY = Math.ceil(blockHeight / 8);
        const blocksPerChannel = numBlocksX * numBlocksY;
        const base = chunkOffset + 8;

        const acCompSize = Number(dv.getBigInt64(base + 24, true));
        const dcCompSize = Number(dv.getBigInt64(base + 32, true));
        const totalAcUncomp = Number(dv.getBigInt64(base + 64, true));
        const totalDcUncomp = Number(dv.getBigInt64(base + 72, true));
        const acCompression = Number(dv.getBigInt64(base + 80, true));
        const ruleSize = dv.getUint16(base + 88, true);
        if (acCompression !== 0) {
            throw new Error(`Unsupported DWAA AC compression mode: ${acCompression}.`);
        }

        const acStart = base + 88 + ruleSize;
        const dcStart = acStart + acCompSize;
        const acCoeffs = new Uint16Array(totalAcUncomp);
        if (acCompSize > 0 && totalAcUncomp > 0) {
            hufUncompress(arr, acStart, acCoeffs, totalAcUncomp);
        }

        const dcRaw = await inflateZlib(arr.subarray(dcStart, dcStart + dcCompSize));
        const dcInterleaved = unreorderOpenExrBytes(dcRaw);
        const dcView = new DataView(dcInterleaved.buffer, dcInterleaved.byteOffset, dcInterleaved.byteLength);
        const dcHalf = new Uint16Array(totalDcUncomp);
        for (let i = 0; i < totalDcUncomp; i++) {
            dcHalf[i] = dcView.getUint16(i * 2, true);
        }

        const channelPlanes = Array.from(
            { length: activeChannels },
            () => new Float32Array(width * blockHeight)
        );

        // OpenEXR DWAA stores DC coefficients planar (channel -> blockY -> blockX)
        // and AC coefficients interleaved per 8x8 block (blockY -> blockX -> channel).
        let acIdx = 0;
        for (let by = 0; by < numBlocksY; by++) {
            for (let bx = 0; bx < numBlocksX; bx++) {
                for (let ch = 0; ch < activeChannels; ch++) {
                    rawBlock.fill(0);
                    rawBlock[0] = halfToFloat(dcHalf[ch * blocksPerChannel + by * numBlocksX + bx]);
                    for (let k = 1; k < 64 && acIdx < totalAcUncomp; k++) {
                        const val = acCoeffs[acIdx++];
                        if (val === 0xff00) {
                            break;
                        }
                        if ((val & 0xff00) === 0xff00) {
                            k += (val & 0xff) - 1;
                        }
                        else {
                            rawBlock[k] = halfToFloat(val);
                        }
                    }
                    for (let k = 0; k < 64; k++) {
                        dctBlock[ZIGZAG[k]] = rawBlock[k];
                    }
                    dctInverse8x8(dctBlock);
                    const plane = channelPlanes[ch];
                    const maxY = Math.min(8, blockHeight - by * 8);
                    const maxX = Math.min(8, width - bx * 8);
                    for (let y = 0; y < maxY; y++) {
                        const dstRow = (by * 8 + y) * width + bx * 8;
                        const srcRow = y * 8;
                        for (let x = 0; x < maxX; x++) {
                            plane[dstRow + x] = dctBlock[srcRow + x];
                        }
                    }
                }
            }
        }

        const pixelCount = width * blockHeight;
        if (isGrayscaleY) {
            const yPlane = channelPlanes[0];
            for (let i = 0; i < pixelCount; i++) {
                const py = (i / width) | 0;
                const px = i % width;
                const dstY = header.lineOrder === 0 ? lineNo + py : height - 1 - (lineNo + py);
                const dstOffset = (dstY * width + px) * 3;
                const gray = clampByte(dwaToLinear(yPlane[i]) * 255);
                rgbBytes[dstOffset] = gray;
                rgbBytes[dstOffset + 1] = gray;
                rgbBytes[dstOffset + 2] = gray;
            }
        }
        else {
            const yPlane = channelPlanes[0];
            const cbPlane = channelPlanes[1];
            const crPlane = channelPlanes[2];
            for (let i = 0; i < pixelCount; i++) {
                const py = (i / width) | 0;
                const px = i % width;
                const dstY = header.lineOrder === 0 ? lineNo + py : height - 1 - (lineNo + py);
                const dstOffset = (dstY * width + px) * 3;
                const yVal = yPlane[i];
                const cbVal = cbPlane[i];
                const crVal = crPlane[i];
                // Rec.709 inverse CSC followed by DWA non-linear to linear curve.
                const r = dwaToLinear(yVal + 1.5747 * crVal);
                const g = dwaToLinear(yVal - 0.1873 * cbVal - 0.4682 * crVal);
                const b = dwaToLinear(yVal + 1.8556 * cbVal);
                rgbBytes[dstOffset] = clampByte(r * 255);
                rgbBytes[dstOffset + 1] = clampByte(g * 255);
                rgbBytes[dstOffset + 2] = clampByte(b * 255);
            }
        }
    }

    return { width, height, rgbBytes };
}

function parseExrHeader(arr, dv) {
    const decoder = new TextDecoder("ascii");
    let pos = 8;
    let compression = 0;
    let lineOrder = 0;
    let dataWindow = null;
    const channels = [];
    while (pos < arr.length && arr[pos] !== 0) {
        const nameEnd = arr.indexOf(0, pos);
        const name = decoder.decode(arr.subarray(pos, nameEnd));
        const typeEnd = arr.indexOf(0, nameEnd + 1);
        const size = dv.getUint32(typeEnd + 1, true);
        const valStart = typeEnd + 5;
        if (name === "compression") {
            compression = arr[valStart];
        }
        else if (name === "lineOrder") {
            lineOrder = arr[valStart];
        }
        else if (name === "dataWindow") {
            dataWindow = {
                xMin: dv.getInt32(valStart, true),
                yMin: dv.getInt32(valStart + 4, true),
                xMax: dv.getInt32(valStart + 8, true),
                yMax: dv.getInt32(valStart + 12, true),
            };
        }
        else if (name === "channels") {
            let c = valStart;
            const end = valStart + size;
            while (c < end && arr[c] !== 0) {
                const ce = arr.indexOf(0, c);
                channels.push(decoder.decode(arr.subarray(c, ce)));
                c = ce + 17;
            }
        }
        pos = valStart + size;
    }
    return {
        compression,
        lineOrder,
        dataWindow,
        channels,
        offsetTableStart: pos + 1,
    };
}

function hufUncompress(array, startOffset, outBuffer, nRaw) {
    const dv = new DataView(array.buffer, array.byteOffset, array.byteLength);
    let offset = startOffset;
    const im = dv.getUint32(offset, true); offset += 4;
    const iM = dv.getUint32(offset, true); offset += 4;
    offset += 4; // tableLength
    const nBits = dv.getUint32(offset, true); offset += 4;
    offset += 4; // reserved
    if (im >= HUF_ENCSIZE || iM >= HUF_ENCSIZE) {
        throw new Error(`Invalid EXR Huffman range: ${im}..${iM}.`);
    }

    const freq = new Int32Array(HUF_ENCSIZE);
    let c = 0;
    let lc = 0;
    const readBits = (n) => {
        while (lc < n) {
            c = (c << 8) | array[offset++];
            lc += 8;
        }
        lc -= n;
        return (c >>> lc) & ((1 << n) - 1);
    };
    for (let i = im; i <= iM; i++) {
        const l = readBits(6);
        freq[i] = l;
        if (l === LONG_ZEROCODE_RUN) {
            const run = readBits(8) + SHORTEST_LONG_RUN;
            for (let z = 0; z < run; z++) {
                freq[i++] = 0;
            }
            i--;
        }
        else if (l >= SHORT_ZEROCODE_RUN) {
            const run = l - SHORT_ZEROCODE_RUN + 2;
            for (let z = 0; z < run; z++) {
                freq[i++] = 0;
            }
            i--;
        }
    }

    const nCode = new Int32Array(59);
    for (let i = 0; i < HUF_ENCSIZE; i++) {
        nCode[freq[i]]++;
    }
    let code = 0;
    for (let i = 58; i > 0; i--) {
        const nextCode = (code + nCode[i]) >>> 1;
        nCode[i] = code;
        code = nextCode;
    }

    const encLen = new Uint8Array(HUF_ENCSIZE);
    const encCode = new Uint32Array(HUF_ENCSIZE);
    for (let i = 0; i < HUF_ENCSIZE; i++) {
        const l = freq[i];
        if (l > 0) {
            encLen[i] = l;
            encCode[i] = nCode[l]++;
        }
    }

    const decLen = new Uint8Array(HUF_DECSIZE);
    const decLit = new Int32Array(HUF_DECSIZE);
    const decLong = new Array(HUF_DECSIZE).fill(null);
    for (let i = im; i <= iM; i++) {
        const l = encLen[i];
        if (l === 0) {
            continue;
        }
        const cd = encCode[i];
        if (l > HUF_DECBITS) {
            const idx = cd >>> (l - HUF_DECBITS);
            if (!decLong[idx]) {
                decLong[idx] = [];
            }
            decLong[idx].push(i);
        }
        else {
            const shift = HUF_DECBITS - l;
            const start = cd << shift;
            const count = 1 << shift;
            for (let k = 0; k < count; k++) {
                decLen[start + k] = l;
                decLit[start + k] = i;
            }
        }
    }

    const inEnd = offset + Math.floor((nBits + 7) / 8);
    let outIdx = 0;
    const emit = (lit) => {
        if (lit === iM) {
            while (lc < 8) {
                c = (c << 8) | (offset < array.length ? array[offset++] : 0);
                lc += 8;
            }
            lc -= 8;
            const run = (c >>> lc) & 0xff;
            const val = outBuffer[outIdx - 1];
            for (let r = 0; r < run && outIdx < nRaw; r++) {
                outBuffer[outIdx++] = val;
            }
        }
        else if (outIdx < nRaw) {
            outBuffer[outIdx++] = lit;
        }
    };

    c = 0;
    lc = 0;
    while (offset < inEnd) {
        c = (c << 8) | array[offset++];
        lc += 8;
        while (lc >= HUF_DECBITS) {
            const idx = (c >>> (lc - HUF_DECBITS)) & HUF_DECMASK;
            const dl = decLen[idx];
            if (dl > 0) {
                lc -= dl;
                emit(decLit[idx]);
            }
            else {
                const list = decLong[idx];
                if (!list) {
                    throw new Error("Corrupted EXR Huffman stream.");
                }
                let matched = false;
                for (let j = 0; j < list.length; j++) {
                    const sym = list[j];
                    const sl = encLen[sym];
                    while (lc < sl && offset < inEnd) {
                        c = (c << 8) | array[offset++];
                        lc += 8;
                    }
                    if (lc >= sl && ((c >>> (lc - sl)) & ((1 << sl) - 1)) === encCode[sym]) {
                        lc -= sl;
                        emit(sym);
                        matched = true;
                        break;
                    }
                }
                if (!matched) {
                    throw new Error("Failed to match long EXR Huffman code.");
                }
            }
        }
    }

    const rem = (8 - nBits) & 7;
    c >>>= rem;
    lc -= rem;
    while (lc > 0) {
        const idx = (c << (HUF_DECBITS - lc)) & HUF_DECMASK;
        const dl = decLen[idx];
        if (dl === 0) {
            throw new Error("Corrupted EXR Huffman tail.");
        }
        lc -= dl;
        emit(decLit[idx]);
    }
}

async function inflateZlib(bytes) {
    const stream = new DecompressionStream("deflate");
    const writer = stream.writable.getWriter();
    const readPromise = new Response(stream.readable).arrayBuffer();
    await writer.write(bytes);
    await writer.close();
    const buffer = await readPromise;
    return new Uint8Array(buffer);
}

function unreorderOpenExrBytes(raw) {
    for (let i = 1; i < raw.length; i++) {
        raw[i] = (raw[i - 1] + raw[i] - 128) & 0xff;
    }
    const out = new Uint8Array(raw.length);
    const half = Math.ceil(raw.length / 2);
    let t1 = 0;
    let t2 = half;
    let s = 0;
    while (s < raw.length) {
        out[s++] = raw[t1++];
        if (s < raw.length) {
            out[s++] = raw[t2++];
        }
    }
    return out;
}

function halfToFloat(h) {
    const s = (h & 0x8000) >> 15;
    const e = (h & 0x7c00) >> 10;
    const f = h & 0x03ff;
    if (e === 0) {
        return (s ? -1 : 1) * 2 ** -14 * (f / 1024);
    }
    if (e === 0x1f) {
        return f ? NaN : (s ? -1 : 1) * Infinity;
    }
    return (s ? -1 : 1) * 2 ** (e - 15) * (1 + f / 1024);
}

function dctInverse8x8(data) {
    for (let row = 0; row < 8; row++) {
        const i = row * 8;
        const x0 = data[i] * DCT_A;
        const x1 = data[i + 1];
        const x2 = data[i + 2];
        const x3 = data[i + 3];
        const x4 = data[i + 4] * DCT_A;
        const x5 = data[i + 5];
        const x6 = data[i + 6];
        const x7 = data[i + 7];
        const y0 = x0 + x4;
        const y1 = x2 * DCT_B + x6 * DCT_C;
        const y2 = x0 - x4;
        const y3 = x2 * DCT_C - x6 * DCT_B;
        const z0 = y0 + y1;
        const z1 = y2 + y3;
        const z2 = y2 - y3;
        const z3 = y0 - y1;
        const w0 = x1 * DCT_D + x3 * DCT_E + x5 * DCT_F + x7 * DCT_G;
        const w1 = x1 * DCT_E - x3 * DCT_G - x5 * DCT_D - x7 * DCT_F;
        const w2 = x1 * DCT_F - x3 * DCT_D + x5 * DCT_G + x7 * DCT_E;
        const w3 = x1 * DCT_G - x3 * DCT_F + x5 * DCT_E - x7 * DCT_D;
        data[i] = z0 + w0;
        data[i + 1] = z1 + w1;
        data[i + 2] = z2 + w2;
        data[i + 3] = z3 + w3;
        data[i + 4] = z3 - w3;
        data[i + 5] = z2 - w2;
        data[i + 6] = z1 - w1;
        data[i + 7] = z0 - w0;
    }
    for (let col = 0; col < 8; col++) {
        const x0 = data[col] * DCT_A;
        const x1 = data[col + 8];
        const x2 = data[col + 16];
        const x3 = data[col + 24];
        const x4 = data[col + 32] * DCT_A;
        const x5 = data[col + 40];
        const x6 = data[col + 48];
        const x7 = data[col + 56];
        const y0 = x0 + x4;
        const y1 = x2 * DCT_B + x6 * DCT_C;
        const y2 = x0 - x4;
        const y3 = x2 * DCT_C - x6 * DCT_B;
        const z0 = y0 + y1;
        const z1 = y2 + y3;
        const z2 = y2 - y3;
        const z3 = y0 - y1;
        const w0 = x1 * DCT_D + x3 * DCT_E + x5 * DCT_F + x7 * DCT_G;
        const w1 = x1 * DCT_E - x3 * DCT_G - x5 * DCT_D - x7 * DCT_F;
        const w2 = x1 * DCT_F - x3 * DCT_D + x5 * DCT_G + x7 * DCT_E;
        const w3 = x1 * DCT_G - x3 * DCT_F + x5 * DCT_E - x7 * DCT_D;
        data[col] = z0 + w0;
        data[col + 8] = z1 + w1;
        data[col + 16] = z2 + w2;
        data[col + 24] = z3 + w3;
        data[col + 32] = z3 - w3;
        data[col + 40] = z2 - w2;
        data[col + 48] = z1 - w1;
        data[col + 56] = z0 - w0;
    }
}

function dwaToLinear(x) {
    if (x <= 1) {
        return Math.sign(x) * Math.pow(Math.abs(x), 2.2);
    }
    return Math.sign(x) * Math.exp(2.2 * (Math.abs(x) - 1));
}

function loadGrayscaleImageBytes(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const width = img.naturalWidth || img.width;
            const height = img.naturalHeight || img.height;
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
                reject(new Error("Could not create 2D canvas context for displacement map."));
                return;
            }
            ctx.drawImage(img, 0, 0);
            const pixels = ctx.getImageData(0, 0, width, height).data;
            const values = new Uint8Array(width * height);
            for (let i = 0; i < values.length; i++) {
                values[i] = pixels[i * 4];
            }
            resolve({ width, height, values });
        };
        img.onerror = () => reject(new Error(`Failed to load displacement image: ${url}`));
        img.src = url;
    });
}

function clampByte(value) {
    return Math.max(0, Math.min(255, Math.round(value)));
}
