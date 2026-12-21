# 기존 GitHub 저장소에 웹으로 올리기

GitHub 웹사이트에서만 진행합니다. 저장소가 이미 있고, 사이트 파일을 `main` 브랜치의 최상위에 올리는 기준입니다.

## 1. ZIP 압축 해제

압축을 풀고 `NPU_Nowcasting_Explorer_v0.4_GitHub_WEB` 폴더를 엽니다. 안에 있는 `index.html`, `assets/`, `docs/`, `README.md`를 올립니다.

**ZIP 파일과 바깥 폴더 자체를 업로드하지 않습니다.**

## 2. 이전 배포 워크플로 확인

기존 `.github/workflows/deploy.yml`이 **이전 버전의 사이트를 직접 GitHub Pages에 배포**한다면, 새 게시 방식과 겹치지 않도록 먼저 중지합니다.

**Actions → 해당 이전 배포 워크플로 → ⋯ → Disable workflow**

그 이전 배포 워크플로만 선택하세요. 다른 워크플로와 GitHub Pages의 기본 배포 작업은 중지하지 않습니다. 워크플로 파일을 삭제할 필요도 없습니다. 해당 파일이나 이전 배포 설정이 없다면 이 단계를 건너뜁니다. [공식 안내: 워크플로 중지](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)

## 3. 업로드 화면 열기

기존 저장소의 **Code** 화면에서 `main` 브랜치를 선택하고 **Add file → Upload files**를 누릅니다.

## 4. 폴더 안의 파일과 하위 폴더 올리기

압축을 푼 폴더 안의 항목을 업로드 영역에 드래그합니다. `assets/`와 `docs/`는 폴더 구조를 유지하세요. 업로드 후 **저장소 첫 화면에서 `index.html`이 보여야 합니다.** Pages의 진입 파일은 선택한 게시 폴더의 최상위에 있어야 합니다. [공식 안내: 사이트 진입 파일](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

기존 사이트를 교체한다면 같은 경로의 사이트 파일을 새 버전으로 올리고, 변경 목록을 확인합니다. 저장소의 다른 연구 자료를 지울 필요는 없습니다.

웹 업로드 한도는 **한 번에 100개 파일, 파일당 25 MiB**입니다. [공식 안내: 파일 업로드](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

## 5. 변경 사항 저장

커밋 메시지에 `Update nowcasting explorer v0.4`를 입력합니다. 직접 저장이 허용되면 **Commit directly to the main branch → Commit changes**를 선택합니다.

새 브랜치로 저장하는 경우에는 **Propose changes → Create pull request**로 진행하고, Pull request를 `main`에 병합합니다. 버튼 표시는 선택한 저장 방식에 따라 달라집니다. [공식 안내: 변경 저장](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files)

## 6. Pages 설정

저장소의 **Settings → Pages → Build and deployment**에서 다음과 같이 설정하고 **Save**를 누릅니다.

| 항목 | 선택 값 |
| --- | --- |
| Source | **Deploy from a branch** |
| Branch | **main** |
| Folder | **/(root)** |

별도 빌드 명령이나 새 배포 워크플로를 만들 필요는 없습니다. [공식 안내: 게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 7. 사이트 열기

배포가 끝나면 **Settings → Pages → Visit site**를 누릅니다. 사이트 반영에는 최대 10분이 걸릴 수 있습니다. [공식 안내: 게시된 사이트 확인](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

화면에서 사례와 모델을 바꾸어 GPU·NPU·Difference 영상이 함께 재생되는지 확인합니다. 404 화면이 나오면 `main` 최상위의 `index.html`과 `/(root)` 설정을 다시 확인하세요.

## 비용

공개 저장소의 GitHub Pages는 GitHub Free에서 사용할 수 있습니다. 비공개 저장소의 지원 여부는 계정 요금제에 따라 다릅니다. [공식 안내: GitHub Pages 이용 조건](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
