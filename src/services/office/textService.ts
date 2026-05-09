export async function getSelectedText(): Promise<string> {
  return new Promise((resolve) => {
    if (typeof Office === 'undefined' || !Office.context) {
      resolve('');
      return;
    }
    Office.context.document.getSelectedDataAsync(
      Office.CoercionType.Text,
      (result) => {
        if (result.status === Office.AsyncResultStatus.Failed) {
          resolve('');
        } else {
          resolve((result.value as string) || '');
        }
      }
    );
  });
}

export async function insertText(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    Office.context.document.setSelectedDataAsync(
      text,
      { coercionType: Office.CoercionType.Text },
      (result) => {
        if (result.status === Office.AsyncResultStatus.Failed) {
          reject(new Error(result.error.message));
        } else {
          resolve();
        }
      }
    );
  });
}
