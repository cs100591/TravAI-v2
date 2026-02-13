export type Language = 'en' | 'zh';

export const translations = {
  en: {
    // Home
    home_title_1: "ESCAPE",
    home_title_2: "the crowd.",
    home_system_ready: "System Ready",
    home_init_protocol: "Initialize Protocol",
    home_command_center: "The Command Center",
    home_wishlist: "Wishlist",
    home_saved: "Saved Trips",
    home_documents: "Documents",
    home_global_checklist: "Global Checklist",
    home_archive: "Archive",
    home_vault: "Vault",
    home_editors_choice: "Editor's Choice",
    home_global_hubs: "Global Hubs",
    
    // Nav
    nav_home: "Home",
    nav_plan: "Plan",
    nav_wish: "Wish",
    nav_saved: "Saved",
    
    // Input
    input_origin_label: "Origin Coordinate",
    input_origin_placeholder: "Origin City",
    input_logistics: "Logistics",
    input_timeline: "Route Timeline",
    input_add_waypoint: "Add Waypoint",
    input_arrival: "Arrival",
    input_departure: "Departure",
    input_computed_span: "Computed Span",
    input_days: "DAYS",
    input_vibe: "Vibe Curation",
    input_budget: "Budget",
    input_pace: "Pace",
    input_confirm: "Confirm Strategic Plan",
    
    // Options
    traveler_solo: "Lone Wolf",
    traveler_couple: "Duo",
    traveler_family: "Pack",
    traveler_friends: "Squad",
    
    budget_budget: "Budget",
    budget_standard: "Standard",
    budget_luxury: "Luxury",
    
    pace_slow: "Slow",
    pace_moderate: "Moderate",
    pace_fast: "Fast",

    // Loading
    loading_messages: [
      "Judging your taste in cities...",
      "Filtering out tourist traps...",
      "Calculating regret metrics...",
      "Consulting grumpy locals...",
      "Avoiding Instagram hotspots...",
      "Finding places with no line...",
      "Scanning for authenticity..."
    ],

    // Ready
    ready_complete: "Complete",
    ready_vision: "The Vision",
    ready_is_clear: "is clear.",
    ready_desc: "Tactical escape plan for {dest} initialized.",
    ready_access: "Access Dossier",

    // Itinerary
    itinerary_phase: "Strategic Phase",
    itinerary_edit: "Edit",
    itinerary_done: "Done",
    itinerary_export: "Export",
    itinerary_log_evidence: "Log Evidence",
    itinerary_logged: "Evidence Logged",
    itinerary_mission_complete_q: "Is the mission complete?",
    itinerary_end_mission: "End Mission & Debrief",
    itinerary_compiling: "Compiling Report...",
    itinerary_local_intel: "Local Intel", // Tips title

    // Chat
    chat_title: "Local Intel",
    chat_connected: "Connected: Local Friend",
    chat_placeholder: "Ask something...",
    chat_welcome: "Channel Open.\nAsk for advice.",

    // Report
    report_title: "Travel Log",
    report_official: "The Official Record",
    report_close: "Close File",
    report_no_evidence: "No photographic evidence",
    report_share: "Share to Socials",
    
    // Interests
    interest_real_food: "Real Food (No Instafood)",
    interest_dark_history: "Dark History",
    interest_hidden_gems: "Hidden Gems",
    interest_zero_tourists: "Zero Tourists",
    interest_dive_bars: "Dive Bars",
    interest_urban_decay: "Urban Decay",
    interest_local_markets: "Local Markets",
    interest_silence: "Silence"
  },
  zh: {
    // Home
    home_title_1: "逃离",
    home_title_2: "人潮。",
    home_system_ready: "系统就绪",
    home_init_protocol: "初始化行程",
    home_command_center: "指挥中心",
    home_wishlist: "心愿单",
    home_saved: "已保存",
    home_documents: "文档",
    home_global_checklist: "全球清单",
    home_archive: "归档",
    home_vault: "保险箱",
    home_editors_choice: "编辑推荐",
    home_global_hubs: "全球热点",

    // Nav
    nav_home: "首页",
    nav_plan: "计划",
    nav_wish: "心愿",
    nav_saved: "收藏",

    // Input
    input_origin_label: "出发坐标",
    input_origin_placeholder: "出发城市",
    input_logistics: "路线规划",
    input_timeline: "行程时间轴",
    input_add_waypoint: "增加一站",
    input_arrival: "到达",
    input_departure: "离开",
    input_computed_span: "预计耗时",
    input_days: "天",
    input_vibe: "风格定制",
    input_budget: "预算",
    input_pace: "节奏",
    input_confirm: "确认战术计划",

    // Options
    traveler_solo: "独狼",
    traveler_couple: "二人世界",
    traveler_family: "全家福",
    traveler_friends: "死党团",

    budget_budget: "穷游",
    budget_standard: "标准",
    budget_luxury: "奢华",

    pace_slow: "慢",
    pace_moderate: "中",
    pace_fast: "特种兵",

    // Loading
    loading_messages: [
      "正在评估你的城市品味...",
      "正在过滤游客陷阱...",
      "正在计算最佳性价比...",
      "正在咨询暴躁的本地人...",
      "正在避开网红打卡点...",
      "正在寻找不用排队的好店...",
      "正在扫描地道体验..."
    ],

    // Ready
    ready_complete: "完成",
    ready_vision: "愿景",
    ready_is_clear: "已清晰。",
    ready_desc: "{dest} 战术逃亡计划已就绪。",
    ready_access: "查看档案",

    // Itinerary
    itinerary_phase: "战略阶段",
    itinerary_edit: "编辑",
    itinerary_done: "完成",
    itinerary_export: "导出",
    itinerary_log_evidence: "打卡存证",
    itinerary_logged: "已打卡",
    itinerary_mission_complete_q: "行程结束了吗？",
    itinerary_end_mission: "结束行程 & 生成手账",
    itinerary_compiling: "正在生成手账...",
    itinerary_local_intel: "内幕消息",

    // Chat
    chat_title: "内幕消息",
    chat_connected: "连线中：本地通",
    chat_placeholder: "问点什么...",
    chat_welcome: "频道开启。\n问点有深度的。",

    // Report
    report_title: "旅行手账",
    report_official: "官方记录",
    report_close: "关闭档案",
    report_no_evidence: "暂无影像记录",
    report_share: "分享到朋友圈",

    // Interests
    interest_real_food: "地道美食",
    interest_dark_history: "黑暗历史",
    interest_hidden_gems: "隐秘角落",
    interest_zero_tourists: "零游客",
    interest_dive_bars: "小酒馆",
    interest_urban_decay: "城市废墟",
    interest_local_markets: "本地市场",
    interest_silence: "宁静"
  }
};
