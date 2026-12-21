# NPU Nowcasting v1.2

미국 남부의 세 지역에서 GPU와 NPU의 강수 예측과 두 장치의 출력 차이를 비교합니다. 첫 화면에서 등치선과 지역 이어재생이 켜집니다.

[예보 지도 열기](https://park-youngjae.github.io/NPU-Service/)

## 이용 방법

- 상단의 지역명이나 하단의 지도를 누르면 해당 지역으로 이동합니다.
- 지역 이어재생을 끄면 한 지역에서 예보 시각을 반복합니다.
- 예보 시각을 누르면 그 시점에서 멈춥니다. 모델이나 표시 방식을 바꾸면서 같은 시점을 비교할 수 있습니다.
- 휴대폰에서는 GPU, NPU, Difference를 누르거나 지도를 좌우로 밀어 전환합니다.
- 성능 비교에서 모델과 측정 항목을 선택하면 예측 1회당 카드 에너지와 처리 시간을 확인할 수 있습니다.

2019년 1월 2일의 세 지역에 대해 기존 예측 그림의 네 시점을 시각화합니다. 기준 시각은 관측 시계열과 입력 구간을 대조해 재구성했습니다. 지도 색상과 등치선은 그림의 표시 강도를 따릅니다. Difference는 두 장치의 출력 간 절댓값 차이입니다.

## 실행과 업데이트

압축을 푼 폴더에서 `index.html`을 열어 확인할 수 있습니다. GitHub Pages에 적용하려면 `index.html`, `assets/`, `README.md`를 같은 위치에 둡니다. 빌드 과정과 별도 API 키가 필요하지 않습니다.

## 사용 자산

- [SEVIR](https://github.com/MIT-AI-Accelerator/eie-sevir) 관측 영역과 [Natural Earth](https://www.naturalearthdata.com/) 배경 지도
- [Pretendard](https://github.com/orioncactus/pretendard)와 [Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr) 웹 글꼴. 두 글꼴의 라이선스는 `assets/fonts/`에 있습니다.

박영재 · 광운대학교  
Young-Jae Park · Kwangwoon University
