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
# 영상: 덱이 쓰는 짧은 판만, 영문 이름으로
for f in "1_헬피챗/D1_문서생성" "1_헬피챗/D2_문서직접편집" "1_헬피챗/D3_PPT생성" "1_헬피챗/D4_에이전트_만들기" "1_헬피챗/D5_마켓플레이스_수업지도안" "1_헬피챗/D5b_학습모드" "1_헬피챗/D8_세특_일괄" "1_헬피챗/D9_한글양식_올려고치기" "2_관리/D7_공동토큰_계정" "3_헬피코드/D10_한글보고서" "3_헬피코드/D6_간편코딩" "1_헬피챗/D11_PPT템플릿" "1_헬피챗/D12_한글템플릿"; do
  id="$(basename "$f" | cut -d_ -f1)"
  if grep -q "$f.mp4" "$SRC/index.html"; then cp "$V/$f.mp4" "$OUT/videos/$id.mp4"; fi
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

# 휴대폰용으로 큰 그림을 WebP로 줄이고 참조를 바꿉니다(원본 덱은 그대로)
python3 - "$OUT" <<'PY'
import os,re,sys
from PIL import Image
out=sys.argv[1]; mapping={}
for root,_,files in os.walk(os.path.join(out,'assets')):
    for f in files:
        if not f.lower().endswith('.png'): continue
        p=os.path.join(root,f)
        if os.path.getsize(p)<250_000: continue
        im=Image.open(p); im.load()
        if im.width>1200: im=im.resize((1200,round(im.height*1200/im.width)),Image.LANCZOS)
        w=p[:-4]+'.webp'; im.save(w,'WEBP',quality=84,method=6)
        os.remove(p)
        mapping[os.path.relpath(p,out)]=os.path.relpath(w,out)
for name in ('index.html','deck.css','deck.js'):
    fp=os.path.join(out,name); t=open(fp,encoding='utf-8').read()
    for a,b in mapping.items(): t=t.replace(a,b)
    open(fp,'w',encoding='utf-8').write(t)
print('WebP로 바꾼 그림',len(mapping),'장')
PY
echo "public 준비 끝: $(du -sh "$OUT" | cut -f1), 파일 $(find "$OUT" -type f | wc -l | tr -d ' ')개"
