// ZIP método store (sem compressão). PNG já é comprimido; o pacote só junta os arquivos.
function crc32(data) {
  let c = ~0;
  for (let i = 0; i < data.length; i++) {
    c ^= data[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function u16(n) {
  const b = Buffer.alloc(2);
  b.writeUInt16LE(n);
  return b;
}
function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(n >>> 0);
  return b;
}

export function zipStore(arquivos) {
  const locais = [];
  const centrais = [];
  let offset = 0;
  for (const arq of arquivos) {
    const nome = Buffer.from(arq.nome);
    const dados = Buffer.isBuffer(arq.dados) ? arq.dados : Buffer.from(arq.dados);
    const crc = crc32(dados);
    const local = Buffer.concat([
      u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0),
      u32(crc), u32(dados.length), u32(dados.length), u16(nome.length), u16(0),
      nome, dados,
    ]);
    const central = Buffer.concat([
      u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0),
      u32(crc), u32(dados.length), u32(dados.length), u16(nome.length), u16(0), u16(0),
      u16(0), u16(0), u32(0), u32(offset),
      nome,
    ]);
    locais.push(local);
    centrais.push(central);
    offset += local.length;
  }
  const centralBuf = Buffer.concat(centrais);
  const fim = Buffer.concat([
    u32(0x06054b50), u16(0), u16(0), u16(arquivos.length), u16(arquivos.length),
    u32(centralBuf.length), u32(offset), u16(0),
  ]);
  return Buffer.concat([...locais, centralBuf, fim]);
}
