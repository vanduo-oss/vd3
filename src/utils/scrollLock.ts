/**
 * Reference-counted body scroll lock shared across overlay components
 * (`VdSidenav`, `VdOffcanvas`, `useSidenav`) so closing one drawer never
 * clears scroll locking while another overlay remains open.
 */

let overflowLockCount = 0;
let sidenavClassLockCount = 0;

export function lockBodyScroll(): void {
  if (typeof document === "undefined") return;
  overflowLockCount += 1;
  if (overflowLockCount === 1) {
    document.body.style.overflow = "hidden";
  }
}

export function unlockBodyScroll(): void {
  if (typeof document === "undefined") return;
  if (overflowLockCount === 0) return;
  overflowLockCount -= 1;
  if (overflowLockCount === 0) {
    document.body.style.overflow = "";
  }
}

export function lockBodySidenavClass(): void {
  if (typeof document === "undefined") return;
  sidenavClassLockCount += 1;
  if (sidenavClassLockCount === 1) {
    document.body.classList.add("body-sidenav-open");
  }
}

export function unlockBodySidenavClass(): void {
  if (typeof document === "undefined") return;
  if (sidenavClassLockCount === 0) return;
  sidenavClassLockCount -= 1;
  if (sidenavClassLockCount === 0) {
    document.body.classList.remove("body-sidenav-open");
  }
}
