import { Link } from 'react-router';
import PageHeading from '../components/PageHeading.jsx';

export default function NotFoundPage() {
  return (
    <>
      <PageHeading title="Sayfa bulunamadı" description="İstediğiniz adres mevcut değil." />
      <Link to="/nurses" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">
        Personel sayfasına dön
      </Link>
    </>
  );
}
