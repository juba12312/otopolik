import {
  CarFrontIcon,
  DropletsIcon,
  ShieldCheckIcon,
} from "lucide-react";

export default function ShowroomTrustStrip() {
  return (
    <div className="trust">
      <div className="wrap">
        <div className="t">
          <ShieldCheckIcon className="trust-icon" aria-hidden="true" />
          <div>
            <b>Sipariş öncesi teyit</b>
            <span>Marka, model, yıl ve kasa kontrolü</span>
          </div>
        </div>
        <div className="t">
          <CarFrontIcon className="trust-icon" aria-hidden="true" />
          <div>
            <b>Araca özel üretim</b>
            <span>Seçiminize göre hazırlanan paspas seti</span>
          </div>
        </div>
        <div className="t">
          <DropletsIcon className="trust-icon" aria-hidden="true" />
          <div>
            <b>Kolay temizlik</b>
            <span>Çıkar, silkele veya suyla yıka</span>
          </div>
        </div>
      </div>
    </div>
  );
}
