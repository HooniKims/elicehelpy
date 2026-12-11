#!/bin/bash
# 03_덱_v3와 05_시연녹화에서 공개용 파일만 public/으로 모읍니다.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
P="$(cd "$HERE/../.." && pwd)"
SRC="$P/03_덱_v3"; V="$P/05_시연녹화"; OUT="$HERE/public"
rm -rf "$OUT"; mkdir -p "$OUT/assets" "$OUT/videos"
cp "$SRC/deck.css" "$SRC/deck.js" "$OUT/"
cp -R "$SRC/fonts" "$SRC/vendor" "$OUT/"
cp "$SRC/대본.md" "$OUT/notes.md"
cp "$SRC/생성형AI활용_발표자료.pdf" "$OUT/slides.pdf"
# 덱이 실제로 쓰는 그림만
for f in $(grep -oh 'assets/[A-Za-z0-9_./-]*\.\(png\|jpg\|jpeg\|svg\|webp\|gif\)' "$SRC/index.html" "$SRC/deck.css" "$SRC/deck.js" | sort -u); do mkdir -p "$OUT/$(dirname "$f")"; cp "$SRC/$f" "$OUT/$f"; done
# 영상: 짧은 판 11편만, 영문 이름으로
for f in "1_헬피챗/D1_문서생성" "1_헬피챗/D2_문서직접편집" "1_헬피챗/D3_PPT생성" "1_헬피챗/D4_에이전트_만들기" "1_헬피챗/D5_마켓플레이스_수업지도안" "1_헬피챗/D5b_학습모드" "1_헬피챗/D8_세특_일괄" "1_헬피챗/D9_한글양식_올려고치기" "2_관리/D7_공동토큰_계정" "3_헬피코드/D10_한글보고서" "3_헬피코드/D6_간편코딩"; do
  id="$(basename "$f" | cut -d_ -f1)"; cp "$V/$f.mp4" "$OUT/videos/$id.mp4"
done
python3 - "$SRC/index.html" "$OUT/index.html" "$OUT/deck.js" <<'PY'
import re,sys
src,out,js=sys.argv[1:4]
s=open(src,encoding='utf-8').read()
s=re.sub(r'\.\./05_시연녹화/[^/"\']+/(D[0-9b]+)_[^"\']*\.mp4', r'videos/\1.mp4', s)
assert '05_시연녹화' not in s and '../' not in s, '남은 상대 경로'
open(out,'w',encoding='utf-8').write(s)
j=open(js,encoding='utf-8').read().replace("fetch('대본.md'","fetch('notes.md'")
assert "notes.md" in j
open(js,'w',encoding='utf-8').write(j)
PY
echo "public 준비 끝: $(du -sh "$OUT" | cut -f1), 파일 $(find "$OUT" -type f | wc -l | tr -d ' ')개"
