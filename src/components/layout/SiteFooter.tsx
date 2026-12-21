import { Link, useLocation } from 'react-router'
import ZariBrand from './ZariBrand'

export default function SiteFooter({ seller = false }: { seller?: boolean }) {
  const { search } = useLocation()
  const homeTo = { pathname: '/', search: seller ? search : '' }

  return (
    <footer className={seller ? 'site-footer site-footer--seller' : 'site-footer'}>
      <div className="site-footer__notice">
        <div className="site-footer__notice-inner">
          <strong>{seller ? '포트폴리오용 프로젝트' : '포트폴리오 안내'}</strong>
          <p>
            실제 예매·결제·송금은 이루어지지 않습니다. 공연·판매자·회원 정보는 예시이며,
            결제는 토스페이먼츠 테스트 환경에서만 진행됩니다.
          </p>
        </div>
      </div>
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <ZariBrand to={homeTo} />
          <ul className="site-footer__links" aria-label={seller ? '판매자 안내' : '사이트 안내'}>
            <li>{seller ? '판매자 이용약관' : '이용약관'}</li>
            <li><strong>개인정보처리방침</strong></li>
            {seller ? (
              <>
                <li><Link to={{ pathname: '/seller/settlements', search }}>정산 안내</Link></li>
                <li>판매자 고객센터</li>
                <li><Link to={homeTo}>구매 화면으로</Link></li>
              </>
            ) : (
              <>
                <li>고객센터</li>
                <li>공지사항</li>
                <li>판매자 등록 신청</li>
              </>
            )}
          </ul>
        </div>
        <p>
          Zari(자리) · Team Zari 백엔드 6인 세미프로젝트 (2026.12 ~ 2027.01) · 문의 help@zari.example
          <br />
          사업자등록번호 000-00-00000 (예시) · 통신판매업 신고 제0000-서울-0000호 (예시)
        </p>
        <p>Zari는 통신판매중개자로서 통신판매의 당사자가 아닙니다. 공연 정보와 공연 진행에 대한 책임은 각 판매자에게 있습니다.</p>
        <p>© 2026 Team Zari. Portfolio project · Not a real service.</p>
      </div>
    </footer>
  )
}
