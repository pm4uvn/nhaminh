/**
 * Làm lệch tọa độ ngẫu nhiên trong bán kính `radiusKm` — dùng TRƯỚC khi gửi
 * vị trí lên server cho tính năng "Cộng đồng xây nhà", để không ai (kể cả server)
 * biết được địa chỉ chính xác của người chia sẻ. Phân bố đều trong hình
 * tròn (không lệch về góc) bằng phương pháp tọa độ cực.
 */
export function fuzzLocation(
  lat: number,
  lng: number,
  radiusKm: number = 1
): { lat: number; lng: number } {
  const angle = Math.random() * 2 * Math.PI;
  const distanceKm = Math.sqrt(Math.random()) * radiusKm;

  const kmPerDegLat = 111.32;
  const kmPerDegLng = 111.32 * Math.cos((lat * Math.PI) / 180);

  const dLat = (distanceKm * Math.sin(angle)) / kmPerDegLat;
  const dLng = kmPerDegLng > 0 ? (distanceKm * Math.cos(angle)) / kmPerDegLng : 0;

  return { lat: lat + dLat, lng: lng + dLng };
}
