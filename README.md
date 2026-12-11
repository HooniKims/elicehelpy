# 생성형 AI 활용, 교사의 일상에 AI를 더하다

2026 디지털 커넥팅 데이 연수 발표 자료입니다. 엘리스 헬피챗과 헬피코드를 학교에서 직접 써 본 장면을 12월 어느 하루의 순서로 보여 줍니다.

- 발표 화면: https://elicehelpy.alluser.kr/
- 발표 자료 PDF(50쪽): https://elicehelpy.alluser.kr/slides.pdf

## 조작
- → / Space 다음, ← 이전, F 전체 화면, O 장 목록, N 발표 대본, `#번호`로 해당 장

## 담긴 것
- `public/` 발표 화면(HTML·CSS·JS), 글꼴, 그림, 시연 영상 11편(짧은 판), 대본(`notes.md`), PDF
- 시연 영상은 실제 화면을 녹화했고 지난 대화·다른 사람 이름·이메일·경로는 가렸습니다. 세부 특기사항 장면은 가상의 학생으로 찍었습니다.
- 헬피·헬로빗 그림과 제품 아이콘은 엘리스의 공식 그림입니다.

## 다시 배포
작업 폴더에서 `./sync.sh`로 `public/`을 다시 모은 뒤 `npx wrangler deploy`를 실행합니다(Cloudflare `alluser.kr` 존, Worker `elicehelpy`, Custom Domain `elicehelpy.alluser.kr`).
