const app = getApp();

Page({
  data: {
    userInfo: null,
    bestScore: 0,
    leaderboard: [],
    myRank: null,
    loading: true
  },

  onLoad() {
    this.setData({
      userInfo: app.globalData.userInfo,
      bestScore: app.globalData.bestScore
    });
    this.loadLeaderboard();
  },

  onShow() {
    this.setData({
      bestScore: app.globalData.bestScore
    });
  },

  async loadLeaderboard() {
    this.setData({ loading: true });

    try {
      const localLeaderboard = this.getLocalLeaderboard();
      const mockServerData = this.generateMockData();
      
      const allScores = [...localLeaderboard, ...mockServerData];
      allScores.sort((a, b) => b.score - a.score);
      
      const uniquePlayers = {};
      allScores.forEach(player => {
        if (!uniquePlayers[player.openId] || player.score > uniquePlayers[player.openId].score) {
          uniquePlayers[player.openId] = player;
        }
      });
      
      const leaderboard = Object.values(uniquePlayers)
        .sort((a, b) => b.score - a.score)
        .slice(0, 100);

      let myRank = null;
      if (this.data.userInfo) {
        const myOpenId = 'my_user';
        const myIndex = leaderboard.findIndex(p => p.openId === myOpenId);
        if (myIndex >= 0) {
          myRank = myIndex + 1;
        }
      }

      this.setData({
        leaderboard,
        myRank,
        loading: false
      });
    } catch (error) {
      console.error('加载排行榜失败:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  getLocalLeaderboard() {
    const leaderboard = [];
    
    if (this.data.userInfo && this.data.bestScore > 0) {
      leaderboard.push({
        openId: 'my_user',
        nickName: this.data.userInfo.nickName,
        avatarUrl: this.data.userInfo.avatarUrl,
        score: this.data.bestScore,
        isMe: true
      });
    }
    
    return leaderboard;
  },

  generateMockData() {
    const mockNames = [
      '大鹅玩家', '消除达人', '抓鹅小能手', '休闲高手', '游戏达人',
      '快乐玩家', '萌系少女', '技术流', '运气王', '实力派',
      '新手玩家', '老司机', '隐藏大神', '路人甲', '玩家乙',
      '吃瓜群众', '围观群众', '低调大佬', '普通玩家'
    ];
    
    const mockAvatars = [
      'https://img.zcool.cn/community/01786557e4a6fa0000018c1bf08ca.png',
      'https://img.zcool.cn/community/01786557e4a6fa0000018c1bf08ca.png'
    ];

    const mockData = [];
    
    for (let i = 0; i < 20; i++) {
      mockData.push({
        openId: `mock_user_${i}`,
        nickName: mockNames[i] || `玩家${i + 1}`,
        avatarUrl: `https://img.zcool.cn/community/01786557e4a6fa0000018c1bf08ca.png`,
        score: Math.floor(Math.random() * 5000) + 100,
        isMe: false
      });
    }
    
    return mockData;
  },

  getUserProfile(e) {
    wx.getUserProfile({
      desc: '用于展示用户头像和昵称',
      success: (res) => {
        app.globalData.userInfo = res.userInfo;
        this.setData({
          userInfo: res.userInfo
        });
        this.loadLeaderboard();
      }
    });
  },

  getRankStyle(rank) {
    if (rank === 1) return 'rank-gold';
    if (rank === 2) return 'rank-silver';
    if (rank === 3) return 'rank-bronze';
    return '';
  },

  getRankIcon(rank) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  }
});
