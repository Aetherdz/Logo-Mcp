import zlib from 'node:zlib';

export interface TarFileEntry {
  name: string;
  content: Buffer;
  mode?: number;
}

function writeOctal(buf: Buffer, offset: number, length: number, value: number) {
  const str = value.toString(8).padStart(length - 1, '0') + '\0';
  buf.write(str, offset, length, 'ascii');
}

function createHeader(name: string, size: number, mode: number): Buffer {
  const header = Buffer.alloc(512, 0);
  // POSIX ustar header
  header.write(name.slice(0, 100), 0, 100, 'utf8');
  writeOctal(header, 100, 8, mode);
  writeOctal(header, 108, 8, 0);
  writeOctal(header, 116, 8, 0);
  writeOctal(header, 124, 12, size);
  writeOctal(header, 136, 12, Math.floor(Date.now() / 1000));
  // Checksum placeholder (8 spaces)
  header.fill(0x20, 148, 156);
  // Typeflag '0' (regular file)
  header.write('0', 156, 1, 'ascii');
  // Magic + version
  header.write('ustar\0', 257, 6, 'ascii');
  header.write('00', 263, 2, 'ascii');

  let checksum = 0;
  for (let i = 0; i < 512; i++) {
    checksum += header[i];
  }
  const chk = checksum.toString(8).padStart(6, '0') + '\0 ';
  header.write(chk, 148, 8, 'ascii');
  return header;
}

/**
 * Pure zero-dependency POSIX .tar.gz builder using Node's built-in zlib.
 */
export function buildTarGz(entries: TarFileEntry[]): Buffer {
  const chunks: Buffer[] = [];

  for (const entry of entries) {
    const mode = entry.mode ?? 0o644;
    chunks.push(createHeader(entry.name, entry.content.length, mode));
    chunks.push(entry.content);
    const remainder = entry.content.length % 512;
    if (remainder !== 0) {
      chunks.push(Buffer.alloc(512 - remainder, 0));
    }
  }

  // Two 512-byte zero blocks mark end-of-archive
  chunks.push(Buffer.alloc(1024, 0));

  const tarBuffer = Buffer.concat(chunks);
  return zlib.gzipSync(tarBuffer, { level: 9 });
}
