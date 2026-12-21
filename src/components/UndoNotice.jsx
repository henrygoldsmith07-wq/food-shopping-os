import Toast from './Toast.jsx';

/** A recoverable action uses the same readable, pausable notice as every other toast. */
export default function UndoNotice({ message, onUndo, onDismiss, seconds }) {
  return (
    <Toast
      message={message}
      onUndo={onUndo}
      onDismiss={onDismiss}
      seconds={seconds}
    />
  );
}
