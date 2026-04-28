App({
  globalData: {
    userInfo: null,
    userScore: 0,
    bestScore: 0
  },
  
  onLaunch() {
    this.getUserInfo();
    this.loadBestScore();
  },
  
  getUserInfo() {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userInfo']) {
          wx.getUserInfo({
            success: (res) => {
              this.globalData.userInfo = res.userInfo;
            }
          });
        }
      }
    });
  },
  
  loadBestScore() {
    try {
      const bestScore = wx.getStorageSync('bestScore');
      if (bestScore) {
        this.globalData.bestScore = bestScore;
      }
    } catch (e) {
      console.error('读取最高分失败:', e);
    }
  },
  
  saveBestScore(score) {
    if (score > this.globalData.bestScore) {
      this.globalData.bestScore = score;
      try {
        wx.setStorageSync('bestScore', score);
      } catch (e) {
        console.error('保存最高分失败:', e);
      }
    }
  }
});
