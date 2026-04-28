const app = getApp();

const LEVEL_CONFIG = {
  1: {
    name: '新手引导',
    totalItems: 12,
    slotCount: 7,
    itemTypes: ['goose', 'apple', 'banana', 'carrot'],
    tools: {
      remove: 3,
      shuffle: 2,
      collect: 1
    },
    needShake: false,
    description: '点击物品放入卡槽，三个相同物品会自动消除哦！'
  },
  2: {
    name: '挑战进阶',
    totalItems: 24,
    slotCount: 7,
    itemTypes: ['goose', 'apple', 'banana', 'carrot', 'fish', 'cake', 'star'],
    tools: {
      remove: 3,
      shuffle: 3,
      collect: 1
    },
    needShake: true,
    description: '物品变多了！试着摇晃手机让底部物品露出来！'
  }
};

const ITEM_ICONS = {
  'goose': '🦢',
  'apple': '🍎',
  'banana': '🍌',
  'carrot': '🥕',
  'fish': '🐟',
  'cake': '🍰',
  'star': '⭐',
  'heart': '❤️',
  'diamond': '💎',
  'crown': '👑'
};

Page({
  data: {
    level: 1,
    levelConfig: null,
    items: [],
    slot: [],
    slotCount: 7,
    score: 0,
    tools: {
      remove: 3,
      shuffle: 2,
      collect: 1
    },
    selectedTool: null,
    gameStatus: 'playing',
    isShaking: false,
    showTutorial: true,
    tutorialStep: 0,
    itemIcons: ITEM_ICONS
  },

  onLoad(options) {
    const level = parseInt(options.level) || 1;
    this.initLevel(level);
    this.startShakeListener();
  },

  onUnload() {
    this.stopShakeListener();
  },

  initLevel(level) {
    const config = LEVEL_CONFIG[level] || LEVEL_CONFIG[1];
    this.setData({
      level,
      levelConfig: config,
      slotCount: config.slotCount,
      tools: { ...config.tools },
      showTutorial: level === 1
    });
    this.generateItems(config);
  },

  generateItems(config) {
    const items = [];
    const typeCount = Math.ceil(config.totalItems / 3);
    const itemsPerType = 3;

    let itemId = 0;
    for (let i = 0; i < typeCount; i++) {
      const type = config.itemTypes[i % config.itemTypes.length];
      for (let j = 0; j < itemsPerType; j++) {
        items.push({
          id: itemId++,
          type: type,
          icon: ITEM_ICONS[type],
          layer: Math.floor(Math.random() * 3),
          x: Math.random() * 70 + 15,
          y: Math.random() * 60 + 10,
          rotation: Math.random() * 30 - 15,
          visible: true,
          clickable: true
        });
      }
    }

    this.shuffleArray(items);
    items.sort((a, b) => a.layer - b.layer);

    this.setData({
      items,
      slot: [],
      score: 0,
      gameStatus: 'playing'
    });
  },

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  },

  onItemClick(e) {
    if (this.data.gameStatus !== 'playing') return;
    
    const itemId = e.currentTarget.dataset.id;
    const item = this.data.items.find(i => i.id === itemId);
    
    if (!item || !item.visible || !item.clickable) return;
    if (this.data.slot.length >= this.data.slotCount) return;

    if (this.data.selectedTool === 'collect') {
      this.useCollectTool(item);
      return;
    }

    this.addToSlot(item);
    
    if (this.data.showTutorial && this.data.tutorialStep === 0) {
      this.setData({ tutorialStep: 1 });
    }
  },

  addToSlot(item) {
    const newSlot = [...this.data.slot, item.type];
    const newItems = this.data.items.map(i => 
      i.id === item.id ? { ...i, visible: false, clickable: false } : i
    );

    this.setData({
      slot: newSlot,
      items: newItems
    });

    this.checkAndEliminate();
    this.checkGameStatus();
  },

  checkAndEliminate() {
    const slot = [...this.data.slot];
    const typeCount = {};

    slot.forEach(type => {
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    let hasElimination = false;
    const newSlot = [];
    let eliminationScore = 0;

    const remainingCount = {};
    Object.keys(typeCount).forEach(type => {
      const total = typeCount[type];
      const eliminateGroups = Math.floor(total / 3);
      if (eliminateGroups > 0) {
        hasElimination = true;
        eliminationScore += eliminateGroups * 10;
      }
      remainingCount[type] = total % 3;
    });

    slot.forEach(type => {
      if (remainingCount[type] > 0) {
        newSlot.push(type);
        remainingCount[type]--;
      }
    });

    if (hasElimination) {
      this.setData({
        slot: newSlot,
        score: this.data.score + eliminationScore
      });

      wx.vibrateShort({ type: 'medium' });

      if (this.data.showTutorial && this.data.tutorialStep === 1) {
        this.setData({ 
          tutorialStep: 2,
          showTutorial: false 
        });
      }

      setTimeout(() => {
        this.checkAndEliminate();
      }, 300);
    }
  },

  checkGameStatus() {
    const remainingItems = this.data.items.filter(i => i.visible);
    
    if (remainingItems.length === 0) {
      this.gameWin();
      return;
    }

    if (this.data.slot.length >= this.data.slotCount) {
      const typeCount = {};
      this.data.slot.forEach(type => {
        typeCount[type] = (typeCount[type] || 0) + 1;
      });

      const canEliminate = Object.values(typeCount).some(count => count >= 3);
      
      if (!canEliminate) {
        this.gameLose();
      }
    }
  },

  gameWin() {
    this.setData({ gameStatus: 'win' });
    
    const finalScore = this.data.score + this.data.level * 100;
    this.setData({ score: finalScore });
    
    app.saveBestScore(finalScore);

    wx.showModal({
      title: '🎉 恭喜过关！',
      content: `得分：${finalScore} 分`,
      showCancel: false,
      confirmText: '太棒了',
      success: () => {
        if (this.data.level < 2) {
          wx.showModal({
            title: '继续挑战？',
            content: '下一关难度会增加哦！',
            confirmText: '挑战',
            cancelText: '返回',
            success: (res) => {
              if (res.confirm) {
                this.initLevel(this.data.level + 1);
              } else {
                wx.navigateBack();
              }
            }
          });
        } else {
          wx.navigateBack();
        }
      }
    });
  },

  gameLose() {
    this.setData({ gameStatus: 'lose' });
    
    wx.showModal({
      title: '😢 游戏结束',
      content: `得分：${this.data.score} 分`,
      confirmText: '再试一次',
      cancelText: '返回',
      success: (res) => {
        if (res.confirm) {
          this.initLevel(this.data.level);
        } else {
          wx.navigateBack();
        }
      }
    });
  },

  startShakeListener() {
    wx.onAccelerometerChange((res) => {
      if (this.data.gameStatus !== 'playing') return;
      if (this.data.isShaking) return;

      const speed = Math.abs(res.x) + Math.abs(res.y) + Math.abs(res.z);
      
      if (speed > 35) {
        this.handleShake();
      }
    });

    wx.startAccelerometer({
      interval: 'game'
    });
  },

  stopShakeListener() {
    wx.stopAccelerometer();
  },

  handleShake() {
    this.setData({ isShaking: true });

    wx.vibrateShort({ type: 'medium' });

    const items = [...this.data.items].map(item => {
      if (!item.visible) return item;
      return {
        ...item,
        x: Math.random() * 70 + 15,
        y: Math.random() * 60 + 10,
        layer: Math.floor(Math.random() * 3),
        rotation: Math.random() * 30 - 15
      };
    });

    items.sort((a, b) => a.layer - b.layer);

    this.setData({ items });

    setTimeout(() => {
      this.setData({ isShaking: false });
    }, 1000);
  },

  selectTool(e) {
    const tool = e.currentTarget.dataset.tool;
    
    if (this.data.tools[tool] <= 0) {
      wx.showToast({
        title: '道具不足',
        icon: 'none'
      });
      return;
    }

    if (tool === 'remove') {
      this.useRemoveTool();
    } else {
      this.setData({
        selectedTool: this.data.selectedTool === tool ? null : tool
      });
    }
  },

  useRemoveTool() {
    if (this.data.tools.remove <= 0) return;
    if (this.data.slot.length === 0) {
      wx.showToast({
        title: '卡槽中没有物品',
        icon: 'none'
      });
      return;
    }

    const newSlot = [...this.data.slot];
    newSlot.pop();

    this.setData({
      slot: newSlot,
      tools: { ...this.data.tools, remove: this.data.tools.remove - 1 },
      selectedTool: null
    });

    wx.vibrateShort({ type: 'medium' });
    wx.showToast({
      title: '已移除卡槽物品',
      icon: 'success'
    });
  },

  useShuffleTool() {
    if (this.data.tools.shuffle <= 0) return;
    if (this.data.gameStatus !== 'playing') return;

    this.handleShake();

    this.setData({
      tools: { ...this.data.tools, shuffle: this.data.tools.shuffle - 1 }
    });

    wx.showToast({
      title: '已重新排列',
      icon: 'success'
    });
  },

  useCollectTool(item) {
    if (this.data.tools.collect <= 0) return;

    const type = item.type;
    const matchingItems = this.data.items.filter(i => i.type === type && i.visible);
    
    if (matchingItems.length < 3) {
      wx.showToast({
        title: '该物品数量不足3个',
        icon: 'none'
      });
      return;
    }

    const usedItems = matchingItems.slice(0, 3);
    const newItems = this.data.items.map(i => {
      if (usedItems.find(u => u.id === i.id)) {
        return { ...i, visible: false, clickable: false };
      }
      return i;
    });

    this.setData({
      items: newItems,
      tools: { ...this.data.tools, collect: this.data.tools.collect - 1 },
      selectedTool: null,
      score: this.data.score + 20
    });

    wx.vibrateShort({ type: 'medium' });
    wx.showToast({
      title: '凑齐消除！',
      icon: 'success'
    });

    this.checkGameStatus();
  },

  closeTutorial() {
    this.setData({ showTutorial: false });
  }
});
