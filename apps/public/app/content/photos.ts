import type { LocalizedText } from '@ashram/types';

/**
 * Original Ashram photographs, provided by the Ashram for use on the website.
 *
 * Web versions live in `app/assets/photos/` as `<name>-<width>.webp` (480/800/1200/1600 px)
 * plus one `<name>-1200.jpg` fallback. They were cropped only to remove blurred padding
 * bands, never the photograph itself. Vite fingerprints the files at build time.
 *
 * Descriptions (alt text) describe what is visible – including text that appears in the
 * photograph – and never identify people or state facts the Ashram has not confirmed.
 */

const files = import.meta.glob<string>('../assets/photos/*.{webp,jpg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export interface PhotoSource {
  url: string;
  width: number;
}

export interface Photo {
  name: string;
  /** Width ÷ height of the (cropped) photograph. */
  ratio: number;
  /** Default focal point for `object-position` when the frame crops the photo. */
  position: string;
  alt: LocalizedText;
  webp: PhotoSource[];
  jpg: PhotoSource;
}

function sources(name: string): Pick<Photo, 'webp' | 'jpg'> {
  const webp: PhotoSource[] = [];
  let jpg: PhotoSource | undefined;
  for (const [path, url] of Object.entries(files)) {
    const match = path.match(/\/([a-z0-9-]+)-(\d+)\.(webp|jpg)$/);
    if (!match || match[1] !== name) continue;
    const source = { url, width: Number(match[2]) };
    if (match[3] === 'webp') webp.push(source);
    else jpg = source;
  }
  if (!jpg || webp.length === 0) throw new Error(`Missing image files for photo "${name}"`);
  return { webp: webp.sort((a, b) => a.width - b.width), jpg };
}

function photo(name: string, ratio: number, position: string, alt: string): Photo {
  return { name, ratio, position, alt: { en: alt }, ...sources(name) };
}

export const PHOTOS = {
  entrance: photo(
    'ashram-entrance',
    1.7778,
    '70% 50%',
    'Entrance of the Ashram with its name board in Telugu and English reading “Sri Devananda Ashram, Kothapenta”, beside a colourful arched gateway.',
  ),
  shrineMurti: photo(
    'shrine-murti',
    0.76,
    '50% 15%',
    'Marble murti in the Ashram shrine, seated with one hand raised in blessing, draped in saffron cloth and marigold garlands beneath an ornate golden arch.',
  ),
  shrineDecorated: photo(
    'shrine-decorated',
    0.5625,
    '50% 34%',
    'The Ashram shrine decorated for worship, with the murti covered in flower garlands beneath a golden arch and offerings of flowers on the altar.',
  ),
  sadguruPortrait: photo(
    'sadguru-portrait',
    0.7747,
    '50% 40%',
    'Portrait photograph of a smiling swami in saffron robes with sacred ash on the forehead and a rudraksha mala, captioned in Telugu “Sri Sadguru Devananda Saraswati Maharaj”.',
  ),
  swamiPortrait: photo(
    'swami-portrait-be-good',
    2.2378,
    '50% 50%',
    'Painted portrait of a seated swami in ochre robes beside a water vessel, with the words “Be Good, Do Good” and “Be Kind, Be Compassionate”.',
  ),
  utsavam: photo(
    'utsavam-gathering',
    1.7778,
    '40% 40%',
    'A senior swami in saffron robes speaking with devotees at a celebration, in front of a flower-decorated stage and a Telugu festival banner.',
  ),
  bookPresentation: photo(
    'book-presentation',
    1.7778,
    '45% 45%',
    'A monastic in saffron robes presenting a book to a garlanded guest, surrounded by devotees.',
  ),
} satisfies Record<string, Photo>;
