import { UsersRound } from 'lucide-react';
import ModulePlaceholder from '../components/ModulePlaceholder.jsx';
import PageHeading from '../components/PageHeading.jsx';

export default function NursesPage() {
  return (
    <>
      <PageHeading title="Personel" description="Hemşire kayıtları ve vardiya uygunlukları." />
      <ModulePlaceholder icon={UsersRound} title="Personel ekranı hazırlanıyor">
        Kayıt listesi ve personel işlemleri bir sonraki geliştirme aşamasında eklenecek.
      </ModulePlaceholder>
    </>
  );
}
