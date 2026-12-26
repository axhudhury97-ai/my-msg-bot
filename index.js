function getBanglishReply(incomingText) {
  const msg = (incomingText || '').trim().toLowerCase();

  if (!msg) return 'Bolo, ki help lagbe? 🙂';
  if (['hi', 'hlo', 'hello', 'hey', 'salam', 'assalamu'].some(k => msg.includes(k))) {
    return 'Walaikum assalam! Kmn acho?';
  }
  if (msg.includes('kmn') || msg.includes('kemon')) {
    return 'Alhamdulillah bhalo achi, tumi kmn acho?';
  }
  if (msg.includes('naam') || msg.includes('ke tumi')) {
    return 'Ami Hinata. Bolo ki niye kotha bolba?';
  }
  if (msg.includes('thanks') || msg.includes('dhonnobad')) {
    return 'Welcome! Aro kichu lagle bolo.';
  }

  return 'Bujhlam, ektu clear kore bolba?';
}
