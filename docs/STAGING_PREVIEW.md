# 실제 서비스 화면의 합성 미리보기

`https://needu-staging.pages.dev/preview`에서 실제 신규 Home/Shell/Catalog/InstitutionDetail/ReviewCard/Community/PostDetail/Grants 컴포넌트를 그대로 탐색합니다. 기존 별도 정적 카드 화면은 삭제했습니다. 자세한 변경/기능 대조/미구현 범위는 [UI_REVIEW_AND_PARITY.md](UI_REVIEW_AND_PARITY.md)를 확인합니다.

기관 검색→상세→전현직/실습 리뷰 탭, 빈 결과/초기화/정렬, 게시판 필터→글/댓글, 공모 검색을 확인할 수 있습니다. 모든 기관명·평가·글·공고는 합성이며 실제 평가가 아닙니다. 게스트의 리뷰 잠금과 회원 기능 안내도 실제 경계에 맞게 유지합니다.

공개 환경은 closed를 유지합니다. 미리보기는 SDK/API/가입/로그인/작성/메일/SMS/파일/외부 링크/브라우저 저장과 연결하지 않습니다. 검색 입력은 화면 탐색용이며 개인정보를 적지 않습니다. 실제 연결 테스트와 운영 개방이 완료됐다는 의미는 아닙니다.
