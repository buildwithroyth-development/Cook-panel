let listener = () => {}
export const toast = message => listener(message)
export const onToast = f => { listener = f; return () => { listener = () => {} } }
