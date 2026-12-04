import { BadRequestException } from '@nestjs/common';
import { publicBaseUrl } from './env';
import { htmlToAbsoluteUrls, htmlToRelativeUrls } from './uploads';
import { Plain } from './request.dto';

const BLOCK_TYPES = [
  'heading',
  'text',
  'imagetext',
  'gallery',
  'html',
] as const;

const SIDE = ['left', 'right'];

const MAX_BLOCKS = 60;
const MAX_TEXT = 20000;
const MAX_HTML = 100000;
const MAX_GALLERY = 24;

export interface Block {
  type: (typeof BLOCK_TYPES)[number];
  text: string;
  html: string;
  image: string;
  images: string[];
  side: string;
  cols: number;
}

const str = (value: unknown, max: number) =>
  typeof value === 'string' ? value.slice(0, max) : '';
const pick = (value: unknown, allowed: string[]) =>
  allowed.includes(value as string) ? (value as string) : allowed[0];

const toRelative = (value: unknown, baseUrl: string) => {
  const s = str(value, 1000);
  return baseUrl && s.startsWith(baseUrl) ? s.slice(baseUrl.length) : s;
};

const dropOrphanCaption = (block: Block): Block =>
  block.type === 'gallery' && block.images.length === 0
    ? { ...block, text: '' }
    : block;

const hasContent = (block: Block) => {
  switch (block.type) {
    case 'heading':
    case 'text':
      return block.text !== '';
    case 'imagetext':
      return block.image !== '' || block.text !== '';
    case 'gallery':
      return block.images.length > 0;
    case 'html':
      return block.html !== '';
    default:
      return false;
  }
};

export const parseBlocks = (raw: unknown, baseUrl: string): Block[] => {
  let list: unknown = raw;
  if (typeof raw === 'string') {
    if (!raw.trim()) return [];
    try {
      list = JSON.parse(raw);
    } catch {
      throw new BadRequestException('Blocks must be valid JSON');
    }
  }
  if (!Array.isArray(list))
    throw new BadRequestException('Blocks must be a list');
  if (list.length > MAX_BLOCKS)
    throw new BadRequestException(
      `An achievement can have at most ${MAX_BLOCKS} blocks`,
    );

  return list
    .filter(
      (item): item is Plain =>
        !!item && BLOCK_TYPES.includes((item as Plain).type as Block['type']),
    )
    .map((item) => ({
      type: item.type as Block['type'],
      text: str(item.text, MAX_TEXT),
      html: htmlToRelativeUrls(str(item.html, MAX_HTML)),
      image: toRelative(item.image, baseUrl),
      images: (Array.isArray(item.images) ? item.images : [])
        .slice(0, MAX_GALLERY)
        .map((image: unknown) => toRelative(image, baseUrl)),
      side: pick(item.side, SIDE),
      cols: [1, 2, 3, 4].includes(Number(item.cols)) ? Number(item.cols) : 3,
    }))
    .map(dropOrphanCaption)
    .filter(hasContent);
};

const toAbsolute = (value: string, baseUrl: string) =>
  value && value.startsWith('/uploads/') ? `${baseUrl}${value}` : value;

export const withAbsoluteUrls = (
  blocks: Block[] = [],
  baseUrl: string,
): Block[] =>
  blocks.map((block) => ({
    ...block,
    html: block.html ? htmlToAbsoluteUrls(block.html) : block.html,
    image: toAbsolute(block.image, baseUrl),
    images: (block.images || []).map((image) => toAbsolute(image, baseUrl)),
  }));

export const withBlocksUrls = <T extends Plain>(doc: T) => ({
  ...doc,
  blocks: withAbsoluteUrls(doc.blocks as Block[], publicBaseUrl()),
});
