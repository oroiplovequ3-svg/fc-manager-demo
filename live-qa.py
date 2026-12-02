from playwright.sync_api import sync_playwright

BASE = "https://fc-manager-demo.vercel.app"
DL = "/workspace/downloads"
logs = []


def attach(page, label):
    page.on("console", lambda m: logs.append((label, m.type, m.text)) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: logs.append((label, "pageerror", str(e))))


with sync_playwright() as p:
    b = p.chromium.launch()

    ctx = b.new_context(viewport={"width": 1280, "height": 800}, locale="ko-KR")
    pg = ctx.new_page()
    attach(pg, "desktop")
    pg.goto(BASE, wait_until="networkidle")
    pg.get_by_text("안녕하세요, 김지혁 팀장님").wait_for(timeout=30000)
    print("LIVE dashboard loaded")
    pg.screenshot(path=f"{DL}/fc-demo-dashboard.png")

    pg.get_by_role("button", name="가맹점 · 계약").first.click()
    pg.get_by_text("가맹점 계약 대장").first.wait_for()
    pg.get_by_role("button", name="상세").first.click()
    pg.get_by_text("계약서 모의 뷰어").first.wait_for()
    print("LIVE contract viewer OK")
    pg.screenshot(path=f"{DL}/fc-demo-contract.png")
    pg.keyboard.press("Escape")

    pg.get_by_role("button", name="가맹점 등록").click()
    pg.get_by_text("신규 가맹점 · 계약 등록").first.wait_for()
    print("LIVE registration form OK")
    pg.keyboard.press("Escape")

    pg.get_by_role("button", name="자료 취합 · 자료실").first.click()
    pg.get_by_text("점주 서류 취합 매트릭스").first.wait_for()
    print("LIVE docs matrix OK")
    pg.screenshot(path=f"{DL}/fc-demo-docs.png")

    pg.get_by_role("button", name="매뉴얼 · 공문").click()
    pg.get_by_text("2026 겨울 시즌 프로모션 운영 안내").first.wait_for()
    pg.screenshot(path=f"{DL}/fc-demo-library.png")
    pg.get_by_role("button", name="열람 현황").first.click()
    pg.get_by_text("지점별 열람 현황").first.wait_for()
    print("LIVE material modal OK")
    pg.keyboard.press("Escape")

    pg.get_by_role("button", name="가맹점주").first.click()
    pg.get_by_role("button", name="내 매장").first.click()
    pg.wait_for_timeout(700)
    print("LIVE owner mode:", pg.get_by_text("가맹점주 모드로 보는 중").count() > 0)
    pg.screenshot(path=f"{DL}/fc-demo-owner.png")
    ctx.close()

    mctx = b.new_context(
        viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="ko-KR"
    )
    m = mctx.new_page()
    attach(m, "mobile")
    m.goto(BASE, wait_until="networkidle")
    m.get_by_text("안녕하세요, 김지혁 팀장님").wait_for(timeout=30000)
    print("LIVE mobile loaded")
    m.screenshot(path=f"{DL}/fc-demo-mobile-dashboard.png")

    m.get_by_role("button", name="점검").last.click()
    m.get_by_role("button", name="전체 양호").wait_for(timeout=20000)
    m.get_by_role("button", name="전체 양호").click()
    m.locator("text=냉장·냉동고 온도 기록 (1일 2회)").locator("xpath=following-sibling::div//button[text()='미흡']").first.click()
    m.get_by_placeholder("예) 조리대 하부 기름때 발견, 2주 내 재점검 요청").fill("냉장고 2호기 온도 기록 1회 누락. 내일 재점검 요청.")
    m.get_by_role("button", name="샘플 사진 넣기").click()
    m.evaluate("window.scrollTo(0,0)")
    m.wait_for_timeout(400)
    m.screenshot(path=f"{DL}/fc-demo-qsc-mobile.png")
    m.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    m.get_by_role("button", name="점검 리포트 저장").click()
    m.wait_for_timeout(1000)
    saved = m.get_by_text("점검 리포트가 저장되었습니다.").count() > 0
    print("LIVE inspection saved toast:", saved)
    m.reload(wait_until="networkidle")
    m.get_by_role("button", name="점검").last.click()
    m.wait_for_timeout(800)
    persisted = m.get_by_text("냉장고 2호기 온도 기록 1회 누락").count() > 0
    print("LIVE inspection persisted after reload:", persisted)
    m.screenshot(path=f"{DL}/fc-demo-qsc-history-mobile.png")
    m.get_by_role("button", name="자료실").last.click()
    m.get_by_role("button", name="미제출 일괄 독촉").first.wait_for(timeout=20000)
    m.evaluate("window.scrollTo(0,0)")
    m.wait_for_timeout(300)
    m.screenshot(path=f"{DL}/fc-demo-docs-mobile.png")
    mctx.close()
    b.close()

print("CONSOLE:", logs)
print("RESULT:", "PASS" if not logs else "CHECK LOGS")
