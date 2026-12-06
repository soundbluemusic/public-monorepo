/**
 * @fileoverview 옛 서비스 워커 정리 스크립트
 * @environment client-only (inline script)
 *
 * 오프라인 기능은 없앴다(2026-12-06): 오프라인 방문에는 광고가 뜨지 않는다.
 * 예전에 설치된 서비스 워커를 해제하고 그 캐시를 지운다.
 */
export const SERVICE_WORKER_CLEANUP_SCRIPT = `(function() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.getRegistrations().then(function(rs) {
    rs.forEach(function(r) { r.unregister(); });
  }).catch(function() {});
  if (window.caches) {
    caches.keys().then(function(ks) {
      ks.forEach(function(k) { caches.delete(k); });
    }).catch(function() {});
  }
})();`;
