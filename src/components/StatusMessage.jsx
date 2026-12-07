function StatusMessage({ loading, error, isEmpty, emptyText = 'Даних не знайдено.' }) {
  if (loading) {
    return <div className="status-box loading">Завантаження даних з НБУ...</div>;
  }

  if (error) {
    return <div className="status-box error">Помилка: {error}</div>;
  }

  if (isEmpty) {
    return <div className="status-box empty">{emptyText}</div>;
  }

  return null;
}

export default StatusMessage;