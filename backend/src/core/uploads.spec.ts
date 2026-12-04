import { htmlToAbsoluteUrls, htmlToRelativeUrls } from './uploads';

describe('upload links in rich HTML', () => {
  const env = { ...process.env };
  beforeEach(() => {
    process.env.BASE_URL = 'https://api.example.com';
  });
  afterEach(() => {
    process.env = { ...env };
  });

  it('stores links to this API and to localhost as relative paths', () => {
    const html =
      '<img src="https://api.example.com/uploads/images/blocks/a.jpg" />' +
      '<img src="http://localhost:3000/uploads/images/blocks/b.jpg" />' +
      '<a href="https://api.example.com/uploads/documents/c.pdf">c</a>';
    expect(htmlToRelativeUrls(html)).toBe(
      '<img src="/uploads/images/blocks/a.jpg" />' +
        '<img src="/uploads/images/blocks/b.jpg" />' +
        '<a href="/uploads/documents/c.pdf">c</a>',
    );
  });

  it('leaves links to other sites alone', () => {
    const html = '<img src="https://other.site/uploads/x.jpg" />';
    expect(htmlToRelativeUrls(html)).toBe(html);
  });

  it('serves relative upload links with the API address', () => {
    expect(
      htmlToAbsoluteUrls('<img src="/uploads/images/blocks/a.jpg" />'),
    ).toBe('<img src="https://api.example.com/uploads/images/blocks/a.jpg" />');
  });
});
