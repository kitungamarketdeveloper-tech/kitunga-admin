"""Run against local Vite only. Simulate events from clients, Rider and PSP outside the admin UI."""
import os
from playwright.sync_api import sync_playwright, expect
url = 'http://127.0.0.1:' + os.getenv('VITE_PORT', '5173') + '/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p = b.new_page()
    p.set_default_timeout(7000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    user = dict(id='tester', firstName='Agent', lastName='Recette', superAdmin=False, permissions='disbursements.read reconciliation.read rider.pay.read rider.pay.manage orders.read disputes.read disputes.manage escrow.read users.read kyc.read kyc.review audit.read missions.read missions.assign riders.location.read'.split())

    def intercept(r):
        if r.request.method == 'GET' and r.request.url == url + 'api/auth/admin/me':
            return r.fulfill(json=user)
        errors.append(r.request.url)
        r.abort()
    p.route(url + 'api/**', intercept)

    def go(path):
        p.evaluate('path=>location.hash="#/"+path', path)

    def event(name, *args):
        return p.evaluate("async ([name,...args]) => (await import('/e2e/events.js'))[name](...args)", [name, *args])

    def confirm(reason):
        p.fill('.decision-modal textarea', reason)
        p.click('.decision-buttons button:last-child')
        p.wait_for_selector('.decision-modal', state='detached')

    def check(name):
        p.evaluate('document.fonts.ready')
        p.evaluate('window.scrollTo({top:0,behavior:"instant"})')
        assert not errors, errors
        assert p.evaluate('document.documentElement.scrollWidth') == w, name
        if os.getenv('CAPTURES'):
            p.screenshot(path=os.path.join(os.environ['CAPTURES'], name + str(w) + '.png'), full_page=True)
        print(name, w)
    for w, h in [(1440, 900), (390, 844), (768, 1024)]:
        p.set_viewport_size(dict(width=w, height=h))
        p.goto(url + f'?width={w}#/inscriptions/P3')
        p.wait_for_selector('.proof.missing')
        p.click('.kyc-buttons .request')
        confirm('Attestation manquante')
        p.wait_for_selector('.kyc-title .requested')
        event('submitAttestation')
        p.wait_for_selector('.kyc-title .pending')
        assert not p.locator('.proof.missing').count()
        for i in range(3):
            row = p.locator('.proof').nth(i)
            row.locator('button').first.click()
            row.locator('.proof-review .approve').click()
            confirm('Conformité de la pièce vérifiée')
        p.click('.kyc-buttons .approve')
        confirm('Trois justificatifs approuvés')
        p.wait_for_selector('.kyc-title .approved')
        expect(p.locator('.kyc-history')).to_have_count(6)
        check('dossier')
        p.click('.kyc a[href="#/utilisateurs/P3"]')
        p.wait_for_selector('.profile-heading .verified')
        check('profil')
        go('remunerations/politique')
        p.click('.rp-policy button')
        p.fill('#rate-amount', '2,50')
        p.select_option('#rate-currency', 'USD')
        p.click('.rp-modal button[type=submit]')
        p.wait_for_selector('.rp-history')
        go('missions')
        p.click('.dispatch-fields .prepare')
        p.click('.assignment-modal button:last-child')
        p.wait_for_selector('.assignment-modal', state='detached')
        go('commandes/KT04820')
        p.wait_for_selector('.payment')
        expect(p.locator('.payment .funds')).to_contain_text('86,00')
        p.click('.order-grid a[href="#/missions/KT04820"]')
        p.wait_for_selector('.mission-ref .mission-tag.assigned')
        event('collect')
        p.wait_for_selector('.mission-ref .mission-tag.transit')
        event('deliver')
        p.wait_for_selector('.mission-ref .mission-tag.complete')
        expect(p.locator('.mission-steps')).to_contain_text('preuve absente')
        check('mission')
        p.click('a[href="#/remunerations/KT04820"]')
        p.click('a:has-text("Vérifier l’éligibilité")')
        expect(p.locator('.rp-check button')).to_be_disabled()
        event('attachProof')
        p.click('.rp-check button')
        p.wait_for_selector('.rp-check button:disabled')
        expect(p.locator('.rp-check')).to_contain_text('Aucun versement effectué')
        assert event('approvals') == [['KT04820', 250, 'USD']]
        check('forfait')
        go('litiges/KT04817')
        p.click('.ds-grid .primary')
        p.fill('#ds-reason', 'Livraison non reçue')
        p.click('.ds-buttons button:last-child')
        p.wait_for_selector('.ds-grid [role=status]')
        assert not p.locator('.ds-grid a[href*="transactions"]').count()
        assert event('drafts') == [['KT04817', 12000, 'refund']]
        event('recordRefund')
        p.wait_for_selector('.ds-grid a[href="#/transactions/RF-04817"]')
        expect(p.locator('.ds-grid strong')).to_have_text('0,00 $')
        check('litige')
        p.click('.ds-grid a[href="#/transactions/RF-04817"]')
        expect(p.locator('.tx-detail')).to_contain_text('KT04817')
        p.click('.tx-compare')
        result = p.locator('.tx-comparison .tx-result')
        expect(result).to_have_text('Contrôle externe requis')
        event('statement', 11999, 1)
        expect(result).to_have_text('Écart à examiner')
        event('statement', 12000, 2)
        expect(result).to_have_text('Contrôle externe requis')
        event('statement', 12000, 1)
        expect(result).to_have_text('Concordance')
        expect(p.locator('.tx-comparison')).to_contain_text('120,00 USD')
        check('rapprochement')
        go('litiges/fonds')
        expect(p.locator('.ds-body>.ds-metrics')).to_contain_text('38,00')
        go('transactions/rapprochements/RF-04817')
        expect(result).to_have_text('Concordance')
        go('commandes/KT04820')
        expect(p.locator('.handoff')).to_contain_text('Vérification réussie')
        expect(p.locator('.payment .funds')).to_contain_text('Aucun fonds en séquestre')
        assert not errors, errors
    b.close()
