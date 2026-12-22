import { getColumns, contentWidth, MAX_CONTENT_WIDTH } from '../src/utils/layout';

describe('getColumns', () => {
    it('HP portrait -> 2 kolom', () => {
        expect(getColumns(360)).toBe(2);
        expect(getColumns(699)).toBe(2);
    });

    it('landscape / tablet lebar -> 4 kolom', () => {
        expect(getColumns(700)).toBe(4);
        expect(getColumns(1024)).toBe(4);
    });
});

describe('contentWidth', () => {
    it('lebar di bawah batas -> dipakai apa adanya', () => {
        expect(contentWidth(360)).toBe(360);
    });

    it('lebar di atas batas -> dibatasi MAX_CONTENT_WIDTH', () => {
        expect(contentWidth(1200)).toBe(MAX_CONTENT_WIDTH);
    });
});
