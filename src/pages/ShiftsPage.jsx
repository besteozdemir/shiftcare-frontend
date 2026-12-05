import { CalendarDays } from 'lucide-react';
import ModulePlaceholder from '../components/ModulePlaceholder.jsx';
import PageHeading from '../components/PageHeading.jsx';

export default function ShiftsPage() {
  return (
    <>
      <PageHeading title="Vardiya" description="Manuel vardiya atamaları." />
      <ModulePlaceholder icon={CalendarDays} title="Vardiya ekranı hazırlanıyor">
        Atama listesi ve vardiya işlemleri bir sonraki geliştirme aşamasında eklenecek.
      </ModulePlaceholder>
    </>
  );
}
