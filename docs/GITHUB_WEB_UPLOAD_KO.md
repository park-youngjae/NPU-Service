# 기존 사이트를 v0.5로 업데이트하기

대상 저장소는 [park-youngjae/NPU-Service](https://github.com/park-youngjae/NPU-Service)입니다. **GitHub Pages가 이미 켜져 있으므로 파일만 업데이트하면 됩니다.**

## 1. ZIP 압축 해제

압축을 풀고 `NPU_Nowcasting_Explorer_v0.5_Forecast_Map` 폴더를 엽니다. **`index.html`이 바로 보이는 위치**까지 들어가세요.

올릴 항목은 `index.html`, `README.md`, `assets/`, `docs/`입니다. **ZIP 파일이나 바깥 폴더 자체를 올리지 않습니다.**

## 2. 기존 저장소에 업로드

[저장소](https://github.com/park-youngjae/NPU-Service)를 열고 **Code → main → Add file → Upload files**로 이동합니다.

압축을 푼 폴더 **안의 네 항목**을 업로드 영역에 드래그합니다. `assets/`와 `docs/`는 하위 폴더 구조를 유지합니다. 저장소 최상위에 `index.html`이 놓여야 합니다. [공식 파일 업로드 안내](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

같은 경로의 파일은 새 버전으로 교체하고, 새 영상 파일을 추가합니다. 기존 v0.4 영상이 남아 있어도 v0.5는 새 경로를 사용하므로 별도로 삭제할 필요가 없습니다.

## 3. 변경 사항 저장

커밋 메시지에 다음 문구를 입력합니다.

```text
Update forecast map v0.5
```

**Commit directly to the main branch → Commit changes**를 누릅니다. 새 브랜치로 저장했다면 Pull request를 `main`에 병합해야 공개 사이트에 반영됩니다.

## 4. 배포 성공 확인

저장소의 **Actions → pages build and deployment**에서 **가장 최근 실행의 초록 체크(성공)**를 확인합니다. 진행 중이면 완료될 때까지 기다립니다. 빨간 실패 표시가 있으면 그 실행을 열어 오류 내용을 확인합니다. [공식 실행 기록 확인 안내](https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history)

**Settings → Pages는 다시 설정하지 않습니다.** 기존 `main`의 최상위 파일을 자동으로 게시합니다.

## 5. 같은 주소에서 새 화면 열기

[https://park-youngjae.github.io/NPU-Service/](https://park-youngjae.github.io/NPU-Service/)를 열고 **Ctrl+F5**로 새로고침합니다.

**레이더 색상 / 등치선**를 바꾸고 사례·모델을 선택해 지도 위의 세 영상이 함께 재생되는지 확인합니다. 배포 반영에는 최대 10분이 걸릴 수 있습니다. [공식 게시 확인 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

**사이트 주소는 이전과 같습니다.**
