# GitHub Pages 공개 방법 — Windows / GitHub Desktop

## 1. 프로젝트 준비
1. ZIP 압축을 푼 후 `npu-nowcasting-explorer` 폴더가 보이는지 확인한다. `index.html`과 `.github/workflows/deploy.yml`은 같은 프로젝트 루트 아래에 있어야 한다.
2. GitHub Desktop (https://desktop.github.com/) 을 실행하고, GitHub `park-youngjae` 계정으로 로그인한다.

## 2. GitHub 저장소 만들기 및 업로드
3. GitHub Desktop에서 `File` > `Add local repository...` > `Choose...`를 누르고 `npu-nowcasting-explorer` 폴더를 선택한다.
4. Git 저장소가 아니라고 나오면 `create a repository here`를 클릭하여 Repository name `npu-nowcasting-explorer`로 생성한다.
5. 하단 `Summary`에 `Initial NPU Nowcasting Explorer v0.3.1` 입력 후 `Commit to main` 클릭한다.
6. 위쪽 `Publish repository` 클릭; 저장소 이름을 `npu-nowcasting-explorer`로 두고 `Keep this code private` 체크를 해제한 후 `Publish Repository` 클릭한다.

## 3. GitHub Pages 설정
7. 웹에서 `https://github.com/park-youngjae/npu-nowcasting-explorer`에 접속한다(저장소가 실제 생성된 후에만 유효).
8. `Settings` > 왼쪽 `Pages` > `Build and deployment` > `Source`에서 `GitHub Actions` 선택.
9. `Actions` 탭 > `Test and deploy NPU Nowcasting Explorer`를 열어 성공(초록색) 여부를 확인한다. 이미 실패했으면 `Run workflow`로 `main` 실행한다.
10. `Settings` > `Pages`에서 `Visit site`를 눌러 접속, 비교·영상 섹션이 정상 표시되는지 확인한다.

### 주의
- URL 패턴 `https://park-youngjae.github.io/npu-nowcasting-explorer/`는 예상 주소일 뿐, 방문해서 확인할 때까지 실제 공개 완료를 뜻하지 않는다.
- 저장소와 웹페이지는 공개로 설정되므로 비밀키, 원시 NPU trace, 연구실 서버 주소, 학생 개인정보를 추가하지 않는다.
- 논문은 2026-12-06 `Submitted` 상태를 표시한다. 논문 게재/출판으로 설명하지 않는다.
- 영상은 실제 원본 그림에서 가져온 4개 step(5,10,15,20)만 재생한다. 임의 시각 영상이나 온라인 NPU 추론은 제공하지 않는다.
- 최초 공개일은 GitHub Pages가 실제 접속 가능한 시점을 확인한 뒤 기록한다.
