// ============================================================
//  client/src/components/LoadingScreen.js
// ============================================================

import React from "react";
import styles from "./LoadingScreen.module.css";

export default function LoadingScreen() {
  return (
    <div className={styles.wrap}>
      <div className={styles.logo}>
        <span className={styles.logoMark}>◈</span>
        <span className={styles.logoName}>CollabDoc</span>
      </div>
      <div className={styles.dots}>
        <span></span><span></span><span></span>
      </div>
    </div>
  );
}
