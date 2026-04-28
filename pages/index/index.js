const app = getApp();

Page({
  data: {
    userInfo: null,
    bestScore: 0
  },

  onLoad() {
    this.setData({
      userInfo: app.globalData.userInfo,
      bestScore: app.globalData.bestScore
    });
  },

  onShow() {
    this.setData({
      bestScore: app.globalData.bestScore
    });
  },

  getUserProfile(e) {
    wx.getUserProfile({
      desc: '用于展示用户头像和昵称',
      success: (res) => {
        app.globalData.userInfo = res.userInfo;
        this.setData({
          userInfo: res.userInfo
        });
      }
    });
  },

  startGame() {
    wx.navigateTo({
      url: '/pages/game/game?level=1'
    });
  },

  goToLeaderboard() {
    wx.navigateTo({
      url: '/pages/leaderboard/leaderboard'
    });
  }
});
