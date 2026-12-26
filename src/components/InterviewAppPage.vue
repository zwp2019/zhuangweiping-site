<template>
  <section class="interview-page" :class="{ 'is-immersive': props.immersive }">
    <div
      class="container interview-container"
      :class="{ 'is-focus-narrow': props.immersive && (stage === 'interviewing' || stage === 'generating') }"
    >
      <!-- Minimal Immersive HUD <-> Full Top Bar -->
      <Transition name="hud-swap" mode="out-in">
        <header v-if="props.immersive" key="hud" class="immersive-hud no-print">
          <div class="immersive-hud-left">
            <button
              type="button"
              class="clear-mem-btn hud-home-btn"
              title="返回 zhuangweiping.cn 主页"
              @click="emit('back-home')"
            >
              ← 主页
            </button>
            <span class="privacy-badge immersive-badge" title="所有数据仅存放在当前网页内存，不写本地存储、不上传本站服务器">
              <span class="privacy-dot" aria-hidden="true"></span>
              零存储 · 沉浸模式
            </span>
          </div>
          <div class="immersive-hud-actions">
            <button
              v-if="fullscreenSupported"
              type="button"
              class="clear-mem-btn"
              @click="toggleBrowserFullscreen"
            >
              {{ isFullscreen ? '退出全屏' : '全屏' }}
            </button>
            <button type="button" class="clear-mem-btn" @click="clearAllMemory">
              清空内存
            </button>
            <button type="button" class="immersive-btn is-exit" @click="exitImmersive">
              退出沉浸
            </button>
          </div>
        </header>

        <header v-else key="topbar" class="interview-topbar">
          <div class="topbar-left">
            <button type="button" class="back-btn no-print" @click="$emit('back-home')">
              ← 返回首页
            </button>
            <div>
              <h1 class="page-title">AI 模拟面试官 · 网页版</h1>
              <p class="page-subtitle">纯浏览器直连 DeepSeek / OpenAI 兼容接口 · 语音提问 + 实时转写 + 多维评分报告</p>
            </div>
          </div>

          <div class="topbar-right no-print">
            <span class="privacy-badge" title="所有数据仅存放在当前网页内存，不写本地存储、不上传本站服务器">
              <span class="privacy-dot" aria-hidden="true"></span>
              零存储模式 · 仅存于当前内存
            </span>
            <button
              type="button"
              class="immersive-btn"
              title="隐藏导航栏、3D 背景、页脚与非核心提示，专注面试"
              @click="emit('set-immersive', true)"
            >
              ✦ 沉浸模式
            </button>
            <button type="button" class="clear-mem-btn" @click="clearAllMemory">
              清空内存数据
            </button>
          </div>
        </header>
      </Transition>

      <!-- Strict Zero-Storage Privacy Banner -->
      <Transition name="collapse-fade">
        <div v-if="!props.immersive" class="glass-card privacy-banner no-print">
          <div class="privacy-banner-icon" aria-hidden="true">🔒</div>
          <div class="privacy-banner-text">
            <strong>隐私安全承诺：</strong>
            你的 <code>API Key</code>、简历正文（支持本地 <code>.pdf / .md / .txt</code> 纯浏览器解析）、岗位 JD 与问答记录<strong>仅保存在当前页面的运行内存中</strong>，请求直接由浏览器发往你配置的 AI 接口（如
            <code>api.deepseek.com</code>），<strong>绝不经过或上传至 zhuangweiping.cn 服务器</strong>，也<strong>绝不写入本地缓存或 Cookie</strong>；刷新或关闭页面即刻彻底清空。
          </div>
        </div>
      </Transition>

      <!-- Mobile / In-app / Limited Browser Friendly Banner -->
      <Transition name="collapse-fade">
        <div
          v-if="!props.immersive && isMobileOrLimitedEnv && !mobileBannerDismissed"
          class="glass-card mobile-tip-banner no-print"
          role="status"
        >
          <div class="mobile-tip-main">
            <span class="mobile-tip-icon" aria-hidden="true">💻</span>
            <p class="mobile-tip-text">
              检测到移动端或当前浏览器不支持实时语音转写，可直接打字体验完整流程；如需「<strong>语音转写 + 实时声波</strong>」最佳体验，建议复制网址到电脑端 Chrome / Edge 打开。
            </p>
          </div>
          <div class="mobile-tip-actions">
            <button type="button" class="btn-glass small-btn" @click="copyInterviewUrl">
              {{ copiedUrl ? '已复制 ✓' : '复制网址' }}
            </button>
            <button
              type="button"
              class="mobile-tip-close"
              aria-label="关闭提示"
              @click="mobileBannerDismissed = true"
            >
              ×
            </button>
          </div>
        </div>
      </Transition>

      <!-- Global Error Banner -->
      <div v-if="errorMessage" class="error-banner no-print" role="alert">
        <span>⚠ {{ errorMessage }}</span>
        <button type="button" class="err-close" @click="errorMessage = ''">关闭</button>
      </div>

      <Transition name="stage-morph" mode="out-in">
      <!-- STAGE 1: SETUP -->
      <div v-if="stage === 'setup'" key="stage-setup" class="setup-shell">
        <div class="setup-grid">
          <!-- Left Column: API Settings & Resume -->
          <div class="setup-col">
            <section class="glass-card panel-card">
              <div class="panel-head">
                <h2>1. 模型与 API Key（仅内存）</h2>
                <a
                  href="https://platform.deepseek.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="head-link"
                >
                  申请 DeepSeek Key ↗
                </a>
              </div>

              <div class="field-group">
                <label for="api-key-input">DeepSeek / OpenAI 兼容 API Key</label>
                <div class="input-row">
                  <input
                    id="api-key-input"
                    v-model="settings.apiKey"
                    :type="showApiKey ? 'text' : 'password'"
                    class="text-input"
                    autocomplete="off"
                    spellcheck="false"
                    placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                  <button type="button" class="btn-glass small-btn" @click="showApiKey = !showApiKey">
                    {{ showApiKey ? '隐藏' : '显示' }}
                  </button>
                </div>
              </div>

              <div class="two-col-fields">
                <div class="field-group">
                  <label for="base-url-input">Base URL</label>
                  <input
                    id="base-url-input"
                    v-model="settings.baseURL"
                    type="url"
                    class="text-input"
                    placeholder="https://api.deepseek.com"
                  />
                </div>
                <div class="field-group">
                  <label for="model-select">对话模型</label>
                  <select id="model-select" v-model="settings.model" class="text-input">
                    <option value="deepseek-chat">deepseek-chat（推荐 · 快速稳定）</option>
                    <option value="deepseek-reasoner">deepseek-reasoner（深度推理）</option>
                  </select>
                </div>
              </div>

              <div class="test-conn-row">
                <button
                  type="button"
                  class="btn-glass small-btn"
                  :disabled="testingConn"
                  @click="handleTestConnection"
                >
                  {{ testingConn ? '测试中...' : '测试连接' }}
                </button>
                <span
                  v-if="connStatus.message"
                  class="conn-msg"
                  :class="connStatus.ok ? 'is-ok' : 'is-err'"
                >
                  {{ connStatus.message }}
                </span>
              </div>
            </section>

            <section class="glass-card panel-card">
              <div class="panel-head">
                <h2>2. 参照简历（仅本地读取）</h2>
                <span class="meta-pill" :class="{ 'is-ready': resumeCharCount > 0 }">
                  {{ resumeCharCount > 0 ? `${resumeCharCount} 字 · ${resumeLineCount} 行` : '待导入' }}
                </span>
              </div>

              <div class="resume-actions">
                <input
                  ref="fileInputRef"
                  type="file"
                  accept=".pdf,.md,.txt,.markdown,application/pdf,text/plain,text/markdown"
                  class="hidden-file-input"
                  @change="handleResumeFile"
                />
                <button
                  type="button"
                  class="btn-glass small-btn"
                  :disabled="parsingResume"
                  @click="triggerFilePicker"
                >
                  {{ parsingResume ? '正在本地解析 PDF...' : '导入本地 PDF / MD / TXT 简历...' }}
                </button>
                <button type="button" class="btn-glass small-btn" @click="fillSampleResume">
                  填入示例简历体验
                </button>
                <button
                  v-if="resumeText"
                  type="button"
                  class="btn-glass small-btn"
                  @click="resumeText = ''"
                >
                  清空简历
                </button>
              </div>

              <textarea
                v-model="resumeText"
                rows="10"
                class="resume-textarea"
                placeholder="在这里直接粘贴你的简历内容，或点击上方按钮从电脑选择 .pdf / .md / .txt 文件。所有内容只在浏览器当前内存本地解析处理，绝不上传服务器。"
              ></textarea>
            </section>
          </div>

          <!-- Right Column: Interview Parameters -->
          <div class="setup-col">
            <section class="glass-card panel-card">
              <div class="panel-head">
                <h2>3. 面试参数配置</h2>
              </div>

              <div class="field-group">
                <label for="target-role-input">目标岗位</label>
                <input
                  id="target-role-input"
                  v-model="config.targetRole"
                  type="text"
                  class="text-input"
                  placeholder="例如：Java后端工程师"
                />
                <div class="chip-row">
                  <button
                    v-for="role in ROLE_PRESETS"
                    :key="role"
                    type="button"
                    class="preset-chip"
                    :class="{ active: config.targetRole === role }"
                    @click="config.targetRole = role"
                  >
                    {{ role }}
                  </button>
                </div>
              </div>

              <div class="field-group">
                <div class="jd-head-row">
                  <label for="jd-input">目标岗位 JD（选填 · 简历 × JD 交叉压测）</label>
                  <div class="jd-inline-actions">
                    <span class="meta-pill" :class="{ 'is-ready': hasJobDescription }">
                      {{ hasJobDescription ? `${jdCharCount} 字 · 已开启对标` : '选填' }}
                    </span>
                    <button type="button" class="jd-text-btn" @click="fillSampleJd">
                      填入示例 JD
                    </button>
                    <button
                      v-if="jobDescription"
                      type="button"
                      class="jd-text-btn is-muted"
                      @click="jobDescription = ''"
                    >
                      清空
                    </button>
                  </div>
                </div>
                <textarea
                  id="jd-input"
                  v-model="jobDescription"
                  rows="4"
                  class="jd-textarea"
                  placeholder="可直接粘贴 Boss 直聘 / 官网的岗位职责与任职要求。AI 会自动做「简历 × JD」交叉深挖，并专门针对缺口（Gap）出压测题；留空则仅基于简历与岗位名出题。"
                ></textarea>
              </div>

              <div class="field-group">
                <div class="slider-label-row">
                  <label for="q-count-range">面试题数</label>
                  <span class="highlight-val">{{ config.questionCount }} 道题</span>
                </div>
                <input
                  id="q-count-range"
                  v-model.number="config.questionCount"
                  type="range"
                  min="5"
                  max="18"
                  step="1"
                  class="range-slider"
                />
                <div class="range-scale">
                  <span>5 题（轻量）</span>
                  <span>8 题（标准）</span>
                  <span>18 题（完整）</span>
                </div>
              </div>

              <div class="field-group">
                <label>考察深度</label>
                <div class="seg-group">
                  <button
                    v-for="opt in DIFFICULTY_OPTIONS"
                    :key="opt.value"
                    type="button"
                    class="seg-btn"
                    :class="{ active: config.difficulty === opt.value }"
                    @click="config.difficulty = opt.value"
                  >
                    {{ opt.label }}
                  </button>
                </div>
                <p class="field-hint">{{ activeDifficultyDesc }}</p>
              </div>

              <div class="field-group">
                <label>出题侧重</label>
                <div class="seg-group">
                  <button
                    v-for="opt in FOCUS_OPTIONS"
                    :key="opt.value"
                    type="button"
                    class="seg-btn"
                    :class="{ active: config.focus === opt.value }"
                    @click="config.focus = opt.value"
                  >
                    {{ opt.label }}
                  </button>
                </div>
                <p class="field-hint">{{ activeFocusDesc }}</p>
              </div>

              <div class="divider"></div>

              <label class="switch-row">
                <input v-model="config.instantFeedback" type="checkbox" />
                <span>每题作答后立即显示 AI 评分与参考思路</span>
              </label>

              <label class="switch-row">
                <input v-model="config.autoSpeakQuestion" type="checkbox" />
                <span>出题与切题后自动语音朗读题目（中文语音）</span>
              </label>

              <label class="switch-row">
                <input v-model="config.autoImmersive" type="checkbox" />
                <span>开始面试后自动进入沉浸模式（隐藏导航栏、3D 背景与页脚）</span>
              </label>
            </section>

            <section class="glass-card cta-card">
              <div>
                <h3>准备好开始了吗？</h3>
                <p>
                  {{
                    hasJobDescription
                      ? `已开启「简历 × 岗位 JD」交叉深挖与缺口压测，定制 ${config.questionCount} 道面试题，报告附带 JD 匹配度与补齐清单。`
                      : `基于简历定制 ${config.questionCount} 道深度面试题，支持语音转写与多维评分复盘；需要本地录音回放与历史去重可前往下载 macOS / Windows 客户端。`
                  }}
                </p>
              </div>
              <button type="button" class="btn-primary start-btn" @click="startInterview">
                开始模拟面试 →
              </button>
            </section>
          </div>
        </div>
      </div>

      <!-- STAGE 2: GENERATING -->
      <div v-else-if="stage === 'generating'" key="stage-generating" class="glass-card center-stage">
        <div class="spinner" aria-hidden="true"></div>
        <h2>{{ generatingStatus }}</h2>
        <p>正在分析你的简历项目亮点与技术栈边界，通常需要 8 ～ 20 秒...</p>
      </div>

      <!-- STAGE 3: INTERVIEWING -->
      <div v-else-if="stage === 'interviewing' && currentRecord" key="stage-interviewing" class="interview-stage">
        <!-- Progress Bar Header -->
        <div class="glass-card session-bar">
          <div class="session-meta">
            <span class="q-progress-pill">第 {{ currentIndex + 1 }} / {{ records.length }} 题</span>
            <span class="meta-subtle">{{ config.targetRole }} · {{ config.difficulty }}</span>
            <span class="meta-subtle">已用时 {{ formatDuration(totalElapsedSeconds) }}</span>
          </div>

          <div class="session-actions">
            <button
              v-if="!props.immersive"
              type="button"
              class="immersive-btn small-immersive-btn"
              title="隐藏外围元素，专注面试"
              @click="emit('set-immersive', true)"
            >
              ✦ 沉浸模式
            </button>
            <button
              type="button"
              class="btn-glass small-btn"
              :disabled="evaluatingCurrent || generatingReport"
              @click="finishAndGenerateReport"
            >
              {{ generatingReport ? '正在生成总评...' : '提前结束并生成总评' }}
            </button>
          </div>
        </div>

        <div class="progress-rail">
          <div
            class="progress-fill"
            :style="{ width: `${((currentIndex + 1) / records.length) * 100}%` }"
          ></div>
        </div>

        <!-- Question Card -->
        <article class="glass-card question-card">
          <div class="question-head">
            <span class="cat-badge">{{ currentRecord.question.category }}</span>
            <button type="button" class="btn-glass small-btn" @click="toggleSpeakQuestion">
              {{ isSpeaking ? '⏹ 停止朗读' : '🔊 语音朗读题目' }}
            </button>
          </div>

          <h2 class="question-text">{{ currentRecord.question.question }}</h2>

          <p v-if="currentRecord.question.intent" class="question-intent">
            <strong>考察意图：</strong>{{ currentRecord.question.intent }}
          </p>
        </article>

        <!-- Answer & Voice Input Card -->
        <section class="glass-card answer-card">
          <div class="answer-head">
            <h3>你的回答（支持语音实时转写或手动输入）</h3>
            <div class="voice-controls">
              <button
                v-if="speechSupported"
                type="button"
                class="voice-btn"
                :class="{ recording: isRecording }"
                @click="toggleRecording"
              >
                <span class="rec-dot" aria-hidden="true"></span>
                {{ isRecording ? `停止录音转写 (${formatDuration(questionAnswerSeconds)})` : '🎙 开始语音作答' }}
              </button>
              <span v-else class="asr-fallback-note">
                当前浏览器不支持 Web Speech 实时转写，可直接打字作答（建议使用 Chrome / Edge / Safari）
              </span>
            </div>
          </div>

          <!-- Real-time Web Audio API Waveform -->
          <div v-if="isRecording" class="waveform-box" aria-label="实时麦克风波形">
            <div class="waveform-bars">
              <span
                v-for="(level, idx) in waveLevels"
                :key="idx"
                class="wave-bar"
                :style="{ height: `${Math.max(12, Math.round(level * 100))}%` }"
              ></span>
            </div>
            <span class="waveform-hint">正在监听麦克风并实时转写中文... {{ interimTranscript }}</span>
          </div>

          <textarea
            v-model="currentRecord.transcript"
            rows="6"
            class="answer-textarea"
            placeholder="点击「开始语音作答」口述你的思路，或者直接在这里输入/补充你的回答内容..."
          ></textarea>

          <div class="answer-footer">
            <div class="footer-left-btns">
              <button
                type="button"
                class="btn-primary"
                :disabled="evaluatingCurrent || generatingReport"
                @click="submitCurrentAnswer"
              >
                {{
                  evaluatingCurrent
                    ? 'AI 评分点评中...'
                    : config.instantFeedback
                    ? '提交本题并 AI 评分'
                    : currentIndex < records.length - 1
                    ? '保存回答并下一题 →'
                    : '提交并生成总评报告 →'
                }}
              </button>
              <button
                type="button"
                class="btn-glass small-btn"
                :disabled="evaluatingCurrent || generatingReport"
                @click="skipCurrentQuestion"
              >
                跳过本题
              </button>
            </div>

            <div class="footer-right-btns">
              <button
                type="button"
                class="btn-glass small-btn"
                :disabled="currentIndex === 0 || evaluatingCurrent"
                @click="goToQuestion(currentIndex - 1)"
              >
                ← 上一题
              </button>
              <button
                v-if="currentIndex < records.length - 1"
                type="button"
                class="btn-glass small-btn"
                :disabled="evaluatingCurrent"
                @click="goToQuestion(currentIndex + 1)"
              >
                下一题 →
              </button>
              <button
                v-else
                type="button"
                class="btn-primary"
                :disabled="evaluatingCurrent || generatingReport"
                @click="finishAndGenerateReport"
              >
                {{ generatingReport ? '生成中...' : '完成面试并看总评 ✓' }}
              </button>
            </div>
          </div>
        </section>

        <!-- Instant Evaluation Card -->
        <section v-if="currentRecord.evaluation" class="glass-card eval-card">
          <div class="eval-head">
            <div>
              <span class="eval-eyebrow">DeepSeek 单题多维点评</span>
              <h3>本题综合评分</h3>
            </div>
            <div class="score-badge" :class="scoreClass(currentRecord.evaluation.score)">
              {{ currentRecord.evaluation.score }} <span>/ 100</span>
            </div>
          </div>

          <div class="dim-grid">
            <div v-for="dim in formatDimensions(currentRecord.evaluation.dimensions)" :key="dim.label" class="dim-item">
              <div class="dim-top">
                <span>{{ dim.label }}</span>
                <strong>{{ dim.value }}</strong>
              </div>
              <div class="dim-track">
                <div class="dim-fill" :style="{ width: `${Math.min(100, dim.value)}%` }"></div>
              </div>
            </div>
          </div>

          <div class="eval-columns">
            <div class="eval-col">
              <h4>✓ 回答亮点</h4>
              <ul>
                <li v-for="(s, i) in currentRecord.evaluation.strengths" :key="i">{{ s }}</li>
              </ul>
            </div>
            <div class="eval-col">
              <h4>! 不足与改进</h4>
              <ul>
                <li v-for="(w, i) in currentRecord.evaluation.weaknesses" :key="i">{{ w }}</li>
              </ul>
            </div>
          </div>

          <div v-if="currentRecord.evaluation.missedPoints?.length" class="eval-block">
            <h4>遗漏要点</h4>
            <ul>
              <li v-for="(m, i) in currentRecord.evaluation.missedPoints" :key="i">{{ m }}</li>
            </ul>
          </div>

          <div v-if="currentRecord.evaluation.referenceAnswer" class="eval-ref">
            <h4>参考高分回答思路</h4>
            <p>{{ currentRecord.evaluation.referenceAnswer }}</p>
          </div>

          <div v-if="currentRecord.evaluation.followUpHint" class="eval-followup">
            <strong>可能的深挖追问：</strong>{{ currentRecord.evaluation.followUpHint }}
          </div>
        </section>
      </div>

      <!-- STAGE 4: REPORT -->
      <div v-else-if="stage === 'report'" key="stage-report" class="report-stage">
        <div class="glass-card report-hero">
          <div class="report-hero-top">
            <div>
              <span class="eval-eyebrow">Mock Interview Summary Report</span>
              <h2>{{ config.targetRole }} · 模拟面试复盘报告</h2>
              <p class="report-sub">
                难度：{{ config.difficulty }} · 共 {{ records.length }} 题 · 累计用时 {{ formatDuration(totalElapsedSeconds) }}
              </p>
            </div>
            <div v-if="finalReport" class="report-score-box">
              <div class="score-badge large" :class="scoreClass(finalReport.overallScore)">
                {{ finalReport.overallScore }} <span>分</span>
              </div>
              <span class="decision-pill">{{ finalReport.hiringDecision }}</span>
            </div>
          </div>

          <div v-if="finalReport?.dimensions" class="dim-grid">
            <div v-for="dim in formatDimensions(finalReport.dimensions)" :key="dim.label" class="dim-item">
              <div class="dim-top">
                <span>{{ dim.label }}</span>
                <strong>{{ dim.value }}</strong>
              </div>
              <div class="dim-track">
                <div class="dim-fill" :style="{ width: `${Math.min(100, dim.value)}%` }"></div>
              </div>
            </div>
          </div>

          <p v-if="finalReport?.overallComment" class="overall-comment">
            {{ finalReport.overallComment }}
          </p>

          <div v-if="finalReport" class="eval-columns">
            <div class="eval-col">
              <h4>核心竞争优势</h4>
              <ul>
                <li v-for="(s, i) in finalReport.topStrengths" :key="i">{{ s }}</li>
              </ul>
            </div>
            <div class="eval-col">
              <h4>可执行提升建议</h4>
              <ul>
                <li v-for="(p, i) in finalReport.improvementPlan" :key="i">{{ p }}</li>
              </ul>
            </div>
          </div>

          <div v-if="finalReport?.jdMatch" class="jd-match-box">
            <div class="jd-match-head">
              <div>
                <span class="eval-eyebrow">Job Description Match</span>
                <h3>岗位 JD 匹配度与缺口清单</h3>
              </div>
              <div class="score-badge jd-score-badge" :class="scoreClass(finalReport.jdMatch.matchScore)">
                {{ finalReport.jdMatch.matchScore }}<span>%</span>
              </div>
            </div>

            <p v-if="finalReport.jdMatch.summary" class="jd-match-summary">
              {{ finalReport.jdMatch.summary }}
            </p>

            <div class="eval-columns jd-match-columns">
              <div class="eval-col">
                <h4>✓ 已命中 JD 核心要求</h4>
                <ul>
                  <li v-for="(m, i) in finalReport.jdMatch.matchedPoints" :key="i">{{ m }}</li>
                </ul>
              </div>
              <div class="eval-col">
                <h4>▲ JD 能力缺口 / 面试前必补</h4>
                <ul>
                  <li v-for="(g, i) in finalReport.jdMatch.gapPoints" :key="i">{{ g }}</li>
                </ul>
              </div>
            </div>
          </div>

          <div class="report-actions no-print">
            <button type="button" class="btn-primary" @click="exportMarkdownReport">
              导出 Markdown 复盘 (.md) ↓
            </button>
            <button type="button" class="btn-glass" @click="printReport">
              打印 / 另存为 A4 PDF
            </button>
            <button type="button" class="btn-glass" @click="restartSetup">
              重新开始新面试
            </button>
          </div>
        </div>

        <!-- Per-question Review Cards -->
        <div class="report-qa-list">
          <article v-for="rec in records" :key="rec.question.index" class="glass-card report-qa-card">
            <div class="qa-head">
              <span class="cat-badge">Q{{ rec.question.index }} · {{ rec.question.category }}</span>
              <span v-if="rec.skipped" class="status-tag muted">已跳过</span>
              <span v-else-if="rec.evaluation" class="status-tag" :class="scoreClass(rec.evaluation.score)">
                {{ rec.evaluation.score }} 分
              </span>
              <span v-else class="status-tag muted">未评分</span>
            </div>

            <h3>{{ rec.question.question }}</h3>

            <div class="qa-answer-box">
              <strong>你的回答：</strong>
              <p>{{ rec.transcript?.trim() || '（未作答 / 已跳过）' }}</p>
            </div>

            <div v-if="rec.evaluation" class="qa-eval-details">
              <p v-if="rec.evaluation.strengths?.length">
                <strong>亮点：</strong>{{ rec.evaluation.strengths.join('；') }}
              </p>
              <p v-if="rec.evaluation.weaknesses?.length">
                <strong>不足：</strong>{{ rec.evaluation.weaknesses.join('；') }}
              </p>
              <p v-if="rec.evaluation.referenceAnswer">
                <strong>参考思路：</strong>{{ rec.evaluation.referenceAnswer }}
              </p>
            </div>
          </article>
        </div>
      </div>
      </Transition>

      <!-- Subtle More Open-Source Works Discovery Section (Setup & Report only) -->
      <Transition name="collapse-fade">
        <section
          v-if="!props.immersive && (stage === 'setup' || stage === 'report')"
          class="glass-card more-works-section no-print"
          aria-label="探索作者更多免费开源作品"
        >
        <div class="more-works-head">
          <div>
            <span class="more-works-eyebrow">ZWP · 独立开发作品集</span>
            <h2 class="more-works-title">觉得顺手？顺路逛逛 ZWP 的更多免费开源作品</h2>
          </div>
          <button
            type="button"
            class="btn-glass small-btn"
            @click="emit('navigate-section', 'works')"
          >
            浏览全部 10 个作品 →
          </button>
        </div>

        <div class="more-works-grid">
          <button
            type="button"
            class="more-work-card"
            @click="emit('open-work', 'ai-mock-interviewer')"
          >
            <div class="more-work-tag">macOS / Windows</div>
            <h3>AI 模拟面试官 · 客户端</h3>
            <p>支持本地录音回放、历史题库去重与 JD 对标压测，双端免费下载体验。</p>
            <span class="more-work-cta">查看详情与下载 →</span>
          </button>

          <button
            type="button"
            class="more-work-card"
            @click="emit('open-work', 'clipboard-manager-win')"
          >
            <div class="more-work-tag">Apache-2.0 开源</div>
            <h3>Clipboard Board（Win / Mac）</h3>
            <p>底部毛玻璃剪贴板画板 + 本地 OCR 搜图，100% 离线隐私存储。</p>
            <span class="more-work-cta">前往免费获取 →</span>
          </button>

          <button
            type="button"
            class="more-work-card"
            @click="emit('open-work', 'velovpn')"
          >
            <div class="more-work-tag">MIT 开源</div>
            <h3>VeloVPN 双端客户端</h3>
            <p>自制联软 UniVPN / 华为 SVN 轻量原生客户端，免密后台服务。</p>
            <span class="more-work-cta">查看开源仓库 →</span>
          </button>

          <button
            type="button"
            class="more-work-card"
            @click="emit('open-article', 'ai-mock-interviewer')"
          >
            <div class="more-work-tag">技术拆解</div>
            <h3>实战技术拆解笔记</h3>
            <p>复盘 SwiftUI + AVAudioEngine 单流复用与 DeepSeek 简历深挖全过程。</p>
            <span class="more-work-cta">阅读全文 →</span>
          </button>
        </div>
      </section>
      </Transition>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import {
  DIFFICULTY_OPTIONS,
  FOCUS_OPTIONS,
  ROLE_PRESETS,
  evaluateAnswer,
  generateFinalReport,
  generateQuestions,
  testConnection
} from '../utils/deepSeekClient.js'

const props = defineProps({
  immersive: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'back-home',
  'open-work',
  'open-article',
  'navigate-section',
  'toggle-immersive',
  'set-immersive'
])

const INTERVIEW_SHARE_URL = 'https://zhuangweiping.cn/interview/'

// Pure in-memory reactive state (no storage persistence of any kind)
const stage = ref('setup') // 'setup' | 'generating' | 'interviewing' | 'report'
const errorMessage = ref('')

const settings = reactive({
  apiKey: '',
  baseURL: 'https://api.deepseek.com',
  model: 'deepseek-chat'
})
const showApiKey = ref(false)
const testingConn = ref(false)
const connStatus = reactive({ ok: false, message: '' })

const resumeText = ref('')
const jobDescription = ref('')
const fileInputRef = ref(null)
const parsingResume = ref(false)
const mobileBannerDismissed = ref(false)
const copiedUrl = ref(false)
let copyResetTimer = null

const config = reactive({
  targetRole: 'Java后端工程师',
  questionCount: 8,
  difficulty: '标准社招（中高级）',
  focus: '均衡考察',
  instantFeedback: true,
  autoSpeakQuestion: true,
  autoImmersive: true
})

const generatingStatus = ref('正在生成面试题目...')
const records = ref([])
const currentIndex = ref(0)
const evaluatingCurrent = ref(false)
const generatingReport = ref(false)
const finalReport = ref(null)

// Timers
const totalElapsedSeconds = ref(0)
const questionAnswerSeconds = ref(0)
let sessionTimer = null
let answerTimer = null

// Speech synthesis & recognition
const isSpeaking = ref(false)
const isRecording = ref(false)
const interimTranscript = ref('')
const waveLevels = ref(new Array(24).fill(0.14))
const speechSupported =
  typeof window !== 'undefined' &&
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

function detectMobileOrLimitedEnv() {
  if (typeof window === 'undefined') return false
  const ua = navigator.userAgent || ''
  const isMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
  const isInAppBrowser = /MicroMessenger|BiliApp|Bilibili|QQ\/|Weibo/i.test(ua)
  const isNarrowScreen = window.innerWidth <= 768
  return isMobileUa || isInAppBrowser || isNarrowScreen || !speechSupported
}

const isMobileOrLimitedEnv = ref(detectMobileOrLimitedEnv())

function handleViewportResize() {
  isMobileOrLimitedEnv.value = detectMobileOrLimitedEnv()
}

async function copyInterviewUrl() {
  let ok = false
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(INTERVIEW_SHARE_URL)
      ok = true
    }
  } catch {
    ok = false
  }
  if (!ok) {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = INTERVIEW_SHARE_URL
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      ok = document.execCommand('copy')
      document.body.removeChild(textarea)
    } catch {
      ok = false
    }
  }
  if (ok) {
    copiedUrl.value = true
    if (copyResetTimer) clearTimeout(copyResetTimer)
    copyResetTimer = setTimeout(() => {
      copiedUrl.value = false
    }, 2000)
  } else {
    errorMessage.value = `无法自动复制，请手动复制网址：${INTERVIEW_SHARE_URL}`
  }
}

let recognition = null
let audioStream = null
let audioCtx = null
let analyser = null
let waveFrameId = null
let transcriptBeforeRec = ''

const resumeCharCount = computed(() => resumeText.value.trim().length)
const resumeLineCount = computed(() =>
  resumeText.value.split(/\r?\n/).filter((l) => l.trim().length > 0).length
)
const jdCharCount = computed(() => jobDescription.value.trim().length)
const hasJobDescription = computed(() => jdCharCount.value > 0)

const activeDifficultyDesc = computed(
  () => DIFFICULTY_OPTIONS.find((d) => d.value === config.difficulty)?.promptDescription || ''
)
const activeFocusDesc = computed(
  () => FOCUS_OPTIONS.find((f) => f.value === config.focus)?.uiDescription || ''
)

const currentRecord = computed(() => records.value[currentIndex.value] || null)

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function formatDimensions(dims) {
  return [
    { label: '技术准确度', value: dims?.accuracy ?? 0 },
    { label: '架构深度', value: dims?.depth ?? 0 },
    { label: '表达结构', value: dims?.structure ?? 0 },
    { label: hasJobDescription.value ? '岗位/简历贴合度' : '简历贴合度', value: dims?.relevance ?? 0 }
  ]
}

const SAMPLE_JDS = {
  Java后端工程师: `岗位职责：
1. 负责高并发核心业务与物联网平台后端架构设计、接口开发与稳定性治理。
2. 针对百万/千万级数据表开展慢 SQL 治理、索引优化及分库分表方案落地。
3. 建设消息队列削峰、分布式锁幂等与全链路监控告警机制。
任职要求：
- 3年以上 Java 后端开发经验，精通 Spring Boot / MySQL / Redis / RabbitMQ 或 Kafka。
- 熟悉 JVM 调优、并发编程及 Netty 等网络通信框架优先。
- 加分项：有 Kubernetes 容器化、Prometheus 可观测性或国产信创数据库（openGauss / 达梦）迁移经验。`,
  Web全栈工程师: `岗位职责：
1. 独立负责 Web 前后端功能研发，覆盖 Vue 3 前端交互与后端 API/数据库设计。
2. 优化首屏加载性能、构建体积与大模型流式 SSE 交互体验。
任职要求：
- 熟悉 Vue 3 / TypeScript / Vite 以及 Java 或 Node.js 后端开发。
- 掌握 MySQL 索引与事务、Redis 缓存策略及 Nginx / Docker 部署运维。
- 加分项：具备复杂可视化、Three.js 或 AI Agent 工具落地经验。`,
  物联网后端架构: `岗位职责：
1. 设计万台级设备长连接接入网关，保障弱网重连、粘包拆包与心跳保活稳定性。
2. 规划告警洪峰异步削峰、时序数据存储与高可用容灾架构。
任职要求：
- 精通 Netty / TCP 自定义协议编解码、RabbitMQ / Kafka 与 Redis 集群。
- 具备线上高并发压测、故障定位与容量规划经验。
- 加分项：熟悉 MQTT 协议、边缘计算网关或信创服务器适配。`,
  前端开发工程师: `岗位职责：
1. 负责核心中后台与交互产品前端架构设计、组件封装及性能优化。
2. 与后端和设计紧密协作，高质量交付响应式与暗色主题体验。
任职要求：
- 精通 HTML/CSS/JavaScript/TypeScript 及 Vue 3 或 React 生态。
- 熟悉构建优化（Vite/Webpack）、浏览器渲染原理与 Core Web Vitals 调优。
- 加分项：有 WebGL / Three.js、Web Audio / 语音交互或工程化规范落地经验。`,
  产品经理: `岗位职责：
1. 负责 AI / 效率工具产品规划、需求拆解、原型设计与全生命周期迭代。
2. 建立核心数据指标体系（留存、转化、NPS），推动研发团队高效落地。
任职要求：
- 具备清晰的需求分析、竞品拆解与跨团队沟通推进能力。
- 熟悉大模型应用边界、Prompt 策略与用户体验优化。
- 加分项：有从 0 到 1 独立产品上线或开发者工具经验。`
}

function fillSampleJd() {
  const role = config.targetRole.trim()
  jobDescription.value =
    SAMPLE_JDS[role] ||
    `岗位职责：
1. 负责【${role || '目标岗位'}】核心模块设计与研发，保障系统性能与线上稳定性。
2. 参与需求评审、技术选型、性能优化及线上故障排查复盘。
任职要求：
- 扎实的专业基础与独立解决复杂工程问题的能力，重视代码质量与可维护性。
- 具备良好的跨团队协作、问题拆解与技术方案表达能力。
- 加分项：有高并发优化、自动化监控或 AI 工程化落地实践。`
}

function scoreClass(score) {
  if (score >= 85) return 'is-great'
  if (score >= 70) return 'is-good'
  if (score >= 60) return 'is-warn'
  return 'is-low'
}

function triggerFilePicker() {
  fileInputRef.value?.click()
}

async function handleResumeFile(event) {
  const file = event.target?.files?.[0]
  if (!file) return
  event.target.value = ''
  errorMessage.value = ''

  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  if (isPdf) {
    parsingResume.value = true
    try {
      const { extractTextFromPdfFile } = await import('../utils/pdfResumeParser.js')
      const extracted = await extractTextFromPdfFile(file)
      resumeText.value = extracted
    } catch (err) {
      errorMessage.value =
        err?.message || '本地解析 PDF 简历失败，请尝试复制文本粘贴或使用 .md / .txt 文件。'
    } finally {
      parsingResume.value = false
    }
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    resumeText.value = String(reader.result || '').trim()
    errorMessage.value = ''
  }
  reader.onerror = () => {
    errorMessage.value = '读取本地简历文件失败，请尝试直接复制粘贴文本。'
  }
  reader.readAsText(file, 'utf-8')
}

function fillSampleResume() {
  resumeText.value = `# 候选人简历示例（Java 后端 / 全栈工程师）
- 7 年后端与全栈研发经验，熟悉 Java / Spring Boot / MySQL / Redis / RabbitMQ / Netty 与 Vue 3。
- 【智慧消防物联网平台】负责万台级探测器并发接入，基于 Netty LengthFieldBasedFrameDecoder + IdleStateHandler 解决粘包与半开连接问题，配合 RabbitMQ 与 Redis SETNX 消峰幂等处理断电重连告警洪峰。
- 【慢查询治理与信创迁移】对千万级告警历史表做联合索引重排与 Keyset 游标分页改写，将深分页接口从 3.2s 降至 40ms；完成 openEuler + openGauss 国产化数据库适配与对账核验。
- 【AI 应用落地】搭建政企大模型 SSE 流式分析服务，实现断线重连恢复与抢占取消控制。`
  errorMessage.value = ''
}

async function handleTestConnection() {
  connStatus.message = ''
  testingConn.value = true
  try {
    const msg = await testConnection({
      apiKey: settings.apiKey,
      baseURL: settings.baseURL
    })
    connStatus.ok = true
    connStatus.message = msg
  } catch (err) {
    connStatus.ok = false
    connStatus.message = err.message || '连接测试失败'
  } finally {
    testingConn.value = false
  }
}

function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  isSpeaking.value = false
}

function speakText(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return
  stopSpeaking()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'zh-CN'
  utter.rate = 1.05
  utter.onstart = () => {
    isSpeaking.value = true
  }
  utter.onend = () => {
    isSpeaking.value = false
  }
  utter.onerror = () => {
    isSpeaking.value = false
  }
  window.speechSynthesis.speak(utter)
}

function toggleSpeakQuestion() {
  if (isSpeaking.value) {
    stopSpeaking()
  } else if (currentRecord.value?.question?.question) {
    speakText(currentRecord.value.question.question)
  }
}

function stopWaveform() {
  if (waveFrameId) {
    cancelAnimationFrame(waveFrameId)
    waveFrameId = null
  }
  if (audioStream) {
    audioStream.getTracks().forEach((t) => t.stop())
    audioStream = null
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {})
    audioCtx = null
  }
  analyser = null
  waveLevels.value = new Array(24).fill(0.14)
}

async function startWaveform() {
  if (!navigator.mediaDevices?.getUserMedia) return
  try {
    audioStream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    audioCtx = new AudioContextClass()
    const source = audioCtx.createMediaStreamSource(audioStream)
    analyser = audioCtx.createAnalyser()
    analyser.fftSize = 64
    source.connect(analyser)
    const dataArray = new Uint8Array(analyser.frequencyBinCount)

    const tick = () => {
      if (!isRecording.value || !analyser) return
      analyser.getByteFrequencyData(dataArray)
      const bars = []
      const step = Math.max(1, Math.floor(dataArray.length / 24))
      for (let i = 0; i < 24; i++) {
        const val = dataArray[i * step] || 0
        bars.push(Math.min(1, Math.max(0.12, val / 180)))
      }
      waveLevels.value = bars
      waveFrameId = requestAnimationFrame(tick)
    }
    tick()
  } catch {
    // Mic permission denied or unavailable for visual wave; SpeechRecognition may still run or prompt
  }
}

function stopRecording() {
  isRecording.value = false
  interimTranscript.value = ''
  if (answerTimer) {
    clearInterval(answerTimer)
    answerTimer = null
  }
  if (recognition) {
    try {
      recognition.onend = null
      recognition.stop()
    } catch {
      // ignore
    }
    recognition = null
  }
  stopWaveform()
}

async function startRecording() {
  if (!speechSupported || !currentRecord.value) return
  stopSpeaking()
  errorMessage.value = ''

  const RecClass = window.SpeechRecognition || window.webkitSpeechRecognition
  recognition = new RecClass()
  recognition.lang = 'zh-CN'
  recognition.continuous = true
  recognition.interimResults = true

  transcriptBeforeRec = currentRecord.value.transcript
    ? currentRecord.value.transcript.trim() + (currentRecord.value.transcript.trim() ? '\n' : '')
    : ''
  let finalizedChunk = ''

  recognition.onresult = (event) => {
    let interim = ''
    let finalDelta = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const seg = event.results[i][0]?.transcript || ''
      if (event.results[i].isFinal) {
        finalDelta += seg
      } else {
        interim += seg
      }
    }
    if (finalDelta) {
      finalizedChunk += finalDelta
    }
    interimTranscript.value = interim
    if (currentRecord.value) {
      currentRecord.value.transcript = (transcriptBeforeRec + finalizedChunk + interim).trimStart()
    }
  }

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      errorMessage.value = '浏览器未授予麦克风或语音识别权限，请允许权限后重试，或直接打字输入回答。'
      stopRecording()
    }
  }

  recognition.onend = () => {
    // Keep recording cleanly stopped
    if (isRecording.value) {
      stopRecording()
    }
  }

  isRecording.value = true
  questionAnswerSeconds.value = 0
  if (answerTimer) clearInterval(answerTimer)
  answerTimer = setInterval(() => {
    questionAnswerSeconds.value += 1
    if (currentRecord.value) {
      currentRecord.value.durationSeconds += 1
    }
  }, 1000)

  try {
    recognition.start()
    startWaveform()
  } catch (err) {
    errorMessage.value = `无法启动语音识别：${err.message}`
    stopRecording()
  }
}

function toggleRecording() {
  if (isRecording.value) {
    stopRecording()
  } else {
    startRecording()
  }
}

function startSessionTimer() {
  if (sessionTimer) clearInterval(sessionTimer)
  sessionTimer = setInterval(() => {
    totalElapsedSeconds.value += 1
  }, 1000)
}

function stopAllTimersAndAudio() {
  stopRecording()
  stopSpeaking()
  if (sessionTimer) {
    clearInterval(sessionTimer)
    sessionTimer = null
  }
}

const fullscreenSupported =
  typeof document !== 'undefined' && typeof document.documentElement?.requestFullscreen === 'function'
const isFullscreen = ref(false)

function handleFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

async function toggleBrowserFullscreen() {
  if (!fullscreenSupported) return
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else {
      await document.documentElement.requestFullscreen()
    }
  } catch {
    // Browser may block fullscreen if gesture is lost; ignore gracefully
  }
}

function exitImmersive() {
  if (typeof document !== 'undefined' && document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {})
  }
  emit('set-immersive', false)
}

async function startInterview() {
  errorMessage.value = ''
  if (!settings.apiKey.trim()) {
    errorMessage.value = '请先输入你自己的 DeepSeek API Key（仅保存在当前网页内存）。'
    return
  }
  if (!resumeText.value.trim()) {
    errorMessage.value = '请先导入本地简历或粘贴简历文本，也可点击「填入示例简历体验」。'
    return
  }

  if (config.autoImmersive) {
    emit('set-immersive', true)
  }

  stage.value = 'generating'
  generatingStatus.value = hasJobDescription.value
    ? `正在结合简历与岗位 JD，按「${config.focus}」为你定制 ${config.questionCount} 道面试题...`
    : `正在按「${config.focus}」为你定制 ${config.questionCount} 道面试题...`

  try {
    const questions = await generateQuestions({
      resume: resumeText.value.trim(),
      jobDescription: jobDescription.value.trim(),
      config: { ...config },
      settings: { ...settings }
    })

    records.value = questions.map((q) => ({
      question: q,
      transcript: '',
      durationSeconds: 0,
      skipped: false,
      evaluation: null
    }))
    currentIndex.value = 0
    totalElapsedSeconds.value = 0
    finalReport.value = null
    stage.value = 'interviewing'
    startSessionTimer()

    if (config.autoSpeakQuestion && records.value[0]?.question?.question) {
      speakText(records.value[0].question.question)
    }
  } catch (err) {
    stage.value = 'setup'
    errorMessage.value = err.message || '生成面试题目失败，请检查 API Key 或网络。'
  }
}

function goToQuestion(idx) {
  if (idx < 0 || idx >= records.value.length) return
  stopRecording()
  stopSpeaking()
  currentIndex.value = idx
  if (config.autoSpeakQuestion && records.value[idx]?.question?.question) {
    speakText(records.value[idx].question.question)
  }
}

async function submitCurrentAnswer() {
  const rec = currentRecord.value
  if (!rec) return
  stopRecording()
  stopSpeaking()
  errorMessage.value = ''

  if (!config.instantFeedback) {
    if (currentIndex.value < records.value.length - 1) {
      goToQuestion(currentIndex.value + 1)
    } else {
      await finishAndGenerateReport()
    }
    return
  }

  evaluatingCurrent.value = true
  try {
    const evalResult = await evaluateAnswer({
      resume: resumeText.value.trim(),
      jobDescription: jobDescription.value.trim(),
      question: rec.question,
      transcript: rec.transcript,
      durationSeconds: rec.durationSeconds,
      settings: { ...settings }
    })
    rec.skipped = false
    rec.evaluation = evalResult
  } catch (err) {
    errorMessage.value = err.message || 'AI 评分失败，请稍后重试。'
  } finally {
    evaluatingCurrent.value = false
  }
}

function skipCurrentQuestion() {
  const rec = currentRecord.value
  if (!rec) return
  stopRecording()
  stopSpeaking()
  rec.skipped = true
  if (currentIndex.value < records.value.length - 1) {
    goToQuestion(currentIndex.value + 1)
  } else {
    finishAndGenerateReport()
  }
}

async function finishAndGenerateReport() {
  stopAllTimersAndAudio()
  errorMessage.value = ''
  generatingReport.value = true

  try {
    // Evaluate answered but unevaluated questions sequentially so final report has full context
    for (const rec of records.value) {
      if (!rec.skipped && !rec.evaluation && rec.transcript.trim()) {
        rec.evaluation = await evaluateAnswer({
          resume: resumeText.value.trim(),
          jobDescription: jobDescription.value.trim(),
          question: rec.question,
          transcript: rec.transcript,
          durationSeconds: rec.durationSeconds,
          settings: { ...settings }
        })
      }
    }

    finalReport.value = await generateFinalReport({
      resume: resumeText.value.trim(),
      jobDescription: jobDescription.value.trim(),
      config: { ...config },
      records: records.value,
      settings: { ...settings }
    })
    stage.value = 'report'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (err) {
    errorMessage.value = err.message || '生成总评报告失败，请重试。'
  } finally {
    generatingReport.value = false
  }
}

function exportMarkdownReport() {
  const lines = [
    `# AI 模拟面试复盘报告 — ${config.targetRole}`,
    '',
    `- **考察难度**：${config.difficulty}`,
    `- **出题侧重**：${config.focus}`,
    `- **岗位 JD 对标**：${hasJobDescription.value ? `已提供（${jdCharCount.value} 字）` : '未提供'}`,
    `- **累计用时**：${formatDuration(totalElapsedSeconds.value)}`
  ]

  if (finalReport.value) {
    lines.push(`- **综合评分**：${finalReport.value.overallScore} / 100（${finalReport.value.hiringDecision}）`)
    lines.push('', '## 综合评语', finalReport.value.overallComment)
    if (finalReport.value.topStrengths?.length) {
      lines.push('', '## 核心优势', ...finalReport.value.topStrengths.map((s) => `- ${s}`))
    }
    if (finalReport.value.improvementPlan?.length) {
      lines.push('', '## 提升建议', ...finalReport.value.improvementPlan.map((p) => `- ${p}`))
    }
    if (finalReport.value.jdMatch) {
      const jm = finalReport.value.jdMatch
      lines.push(
        '',
        `## 岗位 JD 匹配度与缺口清单（${jm.matchScore}%）`,
        jm.summary
      )
      if (jm.matchedPoints?.length) {
        lines.push('', '### 已命中 JD 核心要求', ...jm.matchedPoints.map((m) => `- ${m}`))
      }
      if (jm.gapPoints?.length) {
        lines.push('', '### JD 能力缺口 / 面试前必补', ...jm.gapPoints.map((g) => `- ${g}`))
      }
    }
  }

  lines.push('', '## 逐题复盘记录')
  for (const rec of records.value) {
    lines.push(
      '',
      `### Q${rec.question.index} [${rec.question.category}] ${rec.question.question}`,
      '',
      `**你的回答**：`,
      rec.transcript?.trim() || '（未作答 / 已跳过）'
    )
    if (rec.evaluation) {
      lines.push(
        '',
        `**评分**：${rec.evaluation.score}/100`,
        `- **亮点**：${rec.evaluation.strengths.join('；')}`,
        `- **不足**：${rec.evaluation.weaknesses.join('；')}`,
        `- **参考高分思路**：${rec.evaluation.referenceAnswer}`
      )
    }
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `AI模拟面试复盘-${config.targetRole}-${new Date().toISOString().slice(0, 10)}.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function printReport() {
  window.print()
}

function restartSetup() {
  stopAllTimersAndAudio()
  records.value = []
  finalReport.value = null
  currentIndex.value = 0
  totalElapsedSeconds.value = 0
  errorMessage.value = ''
  stage.value = 'setup'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function clearAllMemory() {
  stopAllTimersAndAudio()
  settings.apiKey = ''
  settings.baseURL = 'https://api.deepseek.com'
  settings.model = 'deepseek-chat'
  connStatus.message = ''
  resumeText.value = ''
  jobDescription.value = ''
  records.value = []
  finalReport.value = null
  currentIndex.value = 0
  totalElapsedSeconds.value = 0
  errorMessage.value = ''
  stage.value = 'setup'
}

onMounted(() => {
  window.addEventListener('resize', handleViewportResize, { passive: true })
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  handleViewportResize()
  handleFullscreenChange()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleViewportResize)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  if (typeof document !== 'undefined' && document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {})
  }
  if (copyResetTimer) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }
  stopAllTimersAndAudio()
})
</script>

<style scoped>
.interview-page {
  position: relative;
  z-index: 2;
  padding: 112px 0 84px;
  transition: padding 0.48s var(--ease-out-expo);
}

.interview-page.is-immersive {
  padding: 28px 0 56px;
  min-height: 100vh;
}

.interview-container {
  max-width: 1140px;
  transition: max-width 0.52s var(--ease-out-expo);
}

.interview-container.is-focus-narrow {
  max-width: 920px;
}

.immersive-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.immersive-hud-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.hud-home-btn {
  color: var(--text-primary);
}

.immersive-badge {
  animation: immersivePulse 0.9s var(--ease-out-expo) 1;
}

@keyframes immersivePulse {
  0% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.35);
    transform: scale(0.97);
  }
  65% {
    box-shadow: 0 0 0 10px rgba(52, 211, 153, 0);
    transform: scale(1);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(52, 211, 153, 0);
    transform: scale(1);
  }
}

/* HUD <-> Topbar swap transition */
.hud-swap-enter-active,
.hud-swap-leave-active {
  transition: opacity 0.28s var(--ease-out-expo), transform 0.28s var(--ease-out-expo);
}

.hud-swap-enter-from,
.hud-swap-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.99);
}

/* Collapsible banner & discovery section transition */
.collapse-fade-enter-active,
.collapse-fade-leave-active {
  overflow: hidden;
  max-height: 460px;
  transition:
    opacity 0.36s var(--ease-out-expo),
    transform 0.38s var(--ease-out-expo),
    max-height 0.42s var(--ease-out-expo),
    margin-top 0.38s var(--ease-out-expo),
    margin-bottom 0.38s var(--ease-out-expo),
    padding-top 0.38s var(--ease-out-expo),
    padding-bottom 0.38s var(--ease-out-expo);
}

.collapse-fade-enter-from,
.collapse-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.988);
  max-height: 0;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  border-color: transparent !important;
}

/* Stage morph transition */
.stage-morph-enter-active,
.stage-morph-leave-active {
  transition: opacity 0.32s var(--ease-out-expo), transform 0.34s var(--ease-out-expo);
}

.stage-morph-enter-from {
  opacity: 0;
  transform: translateY(14px) scale(0.992);
}

.stage-morph-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.992);
}

.immersive-hud-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.immersive-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(56, 189, 248, 0.45);
  background: rgba(56, 189, 248, 0.12);
  color: var(--accent-ice);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.immersive-btn:hover {
  background: rgba(56, 189, 248, 0.22);
  border-color: var(--accent-ice);
}

.immersive-btn.is-exit {
  border-color: var(--border-strong);
  background: var(--surface-strong);
  color: var(--text-primary);
}

.immersive-btn.is-exit:hover {
  border-color: var(--accent-ice);
  color: var(--accent-ice);
}

.small-immersive-btn {
  padding: 6px 12px;
  font-size: 12px;
}

.session-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.interview-topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
}

.topbar-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.back-btn:hover {
  border-color: var(--accent-ice);
  transform: translateX(-2px);
}

.page-title {
  margin: 0;
  font-size: clamp(24px, 3vw, 32px);
  line-height: 1.2;
}

.page-subtitle {
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.privacy-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid rgba(52, 211, 153, 0.35);
  background: rgba(52, 211, 153, 0.1);
  color: var(--accent-green);
  font-size: 12.5px;
  font-weight: 600;
}

.privacy-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-green);
}

.clear-mem-btn {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.clear-mem-btn:hover {
  color: var(--text-primary);
  border-color: var(--accent-ice);
}

.privacy-banner {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 18px;
  margin-bottom: 20px;
  border-color: rgba(125, 211, 252, 0.26);
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.08), rgba(52, 211, 153, 0.06));
}

.privacy-banner-icon {
  font-size: 18px;
  line-height: 1.4;
}

.privacy-banner-text {
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.privacy-banner-text strong {
  color: var(--text-primary);
}

.privacy-banner-text code {
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--code-bg);
  color: var(--accent-ice);
  font-size: 12.5px;
}

.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 18px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(251, 191, 36, 0.4);
  background: rgba(251, 191, 36, 0.12);
  color: var(--accent-amber);
  font-size: 13.5px;
}

.err-close {
  border: none;
  background: transparent;
  color: inherit;
  font-weight: 600;
  cursor: pointer;
}

.setup-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 20px;
  align-items: start;
}

.setup-col {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.panel-card {
  padding: 22px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
}

.panel-head h2 {
  margin: 0;
  font-size: 17px;
}

.head-link {
  font-size: 12.5px;
  color: var(--accent-ice);
  text-decoration: none;
}

.head-link:hover {
  text-decoration: underline;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 15px;
}

.field-group label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.two-col-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.input-row {
  display: flex;
  gap: 8px;
}

.text-input,
.resume-textarea,
.answer-textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 13.5px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s ease;
}

.text-input:focus,
.resume-textarea:focus,
.answer-textarea:focus {
  border-color: var(--accent-ice);
}

.resume-textarea,
.jd-textarea,
.answer-textarea {
  resize: vertical;
  line-height: 1.6;
}

.jd-textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 13px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s ease;
}

.jd-textarea:focus {
  border-color: var(--accent-ice);
}

.jd-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.jd-inline-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.jd-text-btn {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--accent-ice);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.jd-text-btn:hover {
  text-decoration: underline;
}

.jd-text-btn.is-muted {
  color: var(--text-muted);
}

.jd-match-box {
  margin-top: 16px;
  padding: 16px 18px;
  border-radius: 14px;
  border: 1px solid rgba(56, 189, 248, 0.28);
  background: var(--surface-subtle);
}

.jd-match-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}

.jd-match-head h3 {
  margin: 0;
  font-size: 16px;
}

.jd-score-badge {
  padding: 5px 14px;
  font-size: 20px;
}

.jd-match-summary {
  margin: 0 0 12px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.jd-match-columns {
  margin-bottom: 0;
}

.small-btn {
  padding: 8px 14px;
  font-size: 12.5px;
  white-space: nowrap;
}

.test-conn-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.conn-msg {
  font-size: 12.5px;
}

.conn-msg.is-ok {
  color: var(--accent-green);
}

.conn-msg.is-err {
  color: var(--accent-amber);
}

.meta-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  background: var(--surface-subtle);
  color: var(--text-muted);
}

.meta-pill.is-ready {
  background: rgba(52, 211, 153, 0.14);
  color: var(--accent-green);
}

.resume-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.hidden-file-input {
  display: none;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.preset-chip {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.preset-chip.active {
  border-color: var(--accent-ice);
  color: var(--accent-ice);
  background: rgba(125, 211, 252, 0.12);
}

.slider-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.highlight-val {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--accent-ice);
}

.range-slider {
  width: 100%;
  accent-color: var(--accent-ice);
}

.range-scale {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-muted);
}

.seg-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.seg-btn {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.seg-btn.active {
  border-color: var(--accent-ice);
  background: rgba(125, 211, 252, 0.16);
  color: var(--text-primary);
}

.field-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-muted);
}

.divider {
  height: 1px;
  background: var(--border);
  margin: 12px 0;
}

.switch-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  cursor: pointer;
}

.cta-card {
  padding: 20px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.cta-card h3 {
  margin: 0 0 4px;
  font-size: 16px;
}

.cta-card p {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-secondary);
  max-width: 360px;
}

.start-btn {
  padding: 12px 22px;
  font-size: 14px;
}

.center-stage {
  padding: 64px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.center-stage h2 {
  margin: 0;
  font-size: 20px;
}

.center-stage p {
  margin: 0;
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 3px solid var(--border-strong);
  border-top-color: var(--accent-ice);
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.interview-stage {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.session-bar {
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.session-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.q-progress-pill {
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(125, 211, 252, 0.16);
  color: var(--accent-ice);
  font-size: 13px;
  font-weight: 700;
}

.meta-subtle {
  font-size: 13px;
  color: var(--text-secondary);
}

.progress-rail {
  height: 4px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-ice), var(--accent-pearl));
  transition: width 0.25s ease;
}

.question-card,
.answer-card,
.eval-card,
.report-hero,
.report-qa-card {
  padding: 22px;
}

.question-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.cat-badge {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  color: var(--accent-pearl);
}

.question-text {
  margin: 0 0 12px;
  font-size: clamp(18px, 2.2vw, 22px);
  line-height: 1.5;
}

.question-intent {
  margin: 0;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.answer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.answer-head h3 {
  margin: 0;
  font-size: 15.5px;
}

.voice-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.voice-btn.recording {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.16);
  color: #f87171;
}

.rec-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.asr-fallback-note {
  font-size: 12px;
  color: var(--text-muted);
}

.waveform-box {
  margin-bottom: 12px;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--surface-subtle);
  border: 1px solid rgba(125, 211, 252, 0.2);
}

.waveform-bars {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 36px;
  margin-bottom: 6px;
}

.wave-bar {
  flex: 1;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--accent-ice), var(--accent-pearl));
  transition: height 0.08s linear;
}

.waveform-hint {
  font-size: 12px;
  color: var(--text-secondary);
}

.answer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
}

.footer-left-btns,
.footer-right-btns {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.eval-head,
.report-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 16px;
}

.eval-eyebrow {
  display: block;
  font-size: 11.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent-ice);
  margin-bottom: 4px;
}

.eval-head h3,
.report-hero-top h2 {
  margin: 0;
}

.score-badge {
  padding: 8px 18px;
  border-radius: 14px;
  font-size: 24px;
  font-weight: 800;
}

.score-badge span {
  font-size: 13px;
  font-weight: 500;
  opacity: 0.8;
}

.score-badge.is-great,
.status-tag.is-great {
  background: rgba(52, 211, 153, 0.16);
  color: var(--accent-green);
}

.score-badge.is-good,
.status-tag.is-good {
  background: rgba(125, 211, 252, 0.16);
  color: var(--accent-ice);
}

.score-badge.is-warn,
.status-tag.is-warn {
  background: rgba(251, 191, 36, 0.16);
  color: var(--accent-amber);
}

.score-badge.is-low,
.status-tag.is-low {
  background: rgba(248, 113, 113, 0.16);
  color: #f87171;
}

.dim-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}

.dim-item {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--surface-subtle);
}

.dim-top {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  margin-bottom: 6px;
  color: var(--text-secondary);
}

.dim-top strong {
  color: var(--text-primary);
}

.dim-track {
  height: 5px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}

.dim-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-ice), var(--accent-pearl));
}

.eval-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 14px;
}

.eval-col h4,
.eval-block h4,
.eval-ref h4 {
  margin: 0 0 8px;
  font-size: 14px;
}

.eval-col ul,
.eval-block ul {
  margin: 0;
  padding-left: 18px;
  color: var(--text-secondary);
  font-size: 13.5px;
  line-height: 1.6;
}

.eval-ref {
  padding: 14px;
  border-radius: 12px;
  background: var(--surface-subtle);
  margin-bottom: 10px;
}

.eval-ref p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.eval-followup {
  font-size: 13px;
  color: var(--accent-ice);
}

.report-stage {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.report-sub {
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-size: 13.5px;
}

.report-score-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

.decision-pill {
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border-strong);
  font-size: 13px;
  font-weight: 700;
}

.overall-comment {
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--text-primary);
  margin: 0 0 18px;
}

.report-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.report-qa-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qa-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.status-tag {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.status-tag.muted {
  background: var(--surface-subtle);
  color: var(--text-muted);
}

.report-qa-card h3 {
  margin: 0 0 10px;
  font-size: 16px;
}

.qa-answer-box p,
.qa-eval-details p {
  margin: 4px 0 8px;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.mobile-tip-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 16px;
  margin-bottom: 18px;
  border-color: rgba(251, 191, 36, 0.28);
  background: rgba(251, 191, 36, 0.08);
}

.mobile-tip-main {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.mobile-tip-icon {
  font-size: 16px;
  line-height: 1.45;
}

.mobile-tip-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.mobile-tip-text strong {
  color: var(--text-primary);
}

.mobile-tip-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.mobile-tip-close {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 16px;
  line-height: 1;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: color 0.18s ease, border-color 0.18s ease;
}

.mobile-tip-close:hover {
  color: var(--text-primary);
  border-color: var(--accent-ice);
}

.more-works-section {
  margin-top: 28px;
  padding: 22px;
}

.more-works-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.more-works-eyebrow {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent-ice);
  margin-bottom: 4px;
}

.more-works-title {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
}

.more-works-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.more-work-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 8px;
  padding: 15px 16px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.more-work-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent-ice);
  background: rgba(125, 211, 252, 0.08);
}

.more-work-tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: var(--accent-ice);
  background: rgba(125, 211, 252, 0.12);
}

.more-work-card h3 {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.35;
}

.more-work-card p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--text-secondary);
  flex: 1;
}

.more-work-cta {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-ice);
  margin-top: 2px;
}

@media (max-width: 900px) {
  .setup-grid,
  .dim-grid,
  .eval-columns,
  .two-col-fields {
    grid-template-columns: 1fr;
  }
  .more-works-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .mobile-tip-banner {
    flex-direction: column;
    align-items: flex-start;
  }
  .mobile-tip-actions {
    width: 100%;
    justify-content: flex-end;
  }
  .more-works-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .interview-page,
  .interview-container,
  .immersive-badge,
  .hud-swap-enter-active,
  .hud-swap-leave-active,
  .collapse-fade-enter-active,
  .collapse-fade-leave-active,
  .stage-morph-enter-active,
  .stage-morph-leave-active {
    animation: none !important;
    transition-duration: 0.01ms !important;
  }
}

@media print {
  .no-print {
    display: none !important;
  }
  .interview-page {
    padding: 0;
  }
  .glass-card {
    background: #ffffff !important;
    color: #111827 !important;
    border: 1px solid #d1d5db !important;
    box-shadow: none !important;
  }
}
</style>
