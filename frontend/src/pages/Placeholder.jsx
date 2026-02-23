import styles from './Placeholder.module.css';

export default function Placeholder({ title }) {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>This section is under development.</p>
    </div>
  );
}
