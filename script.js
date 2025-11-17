// ==========================
// Professional AI Trader Core
// ==========================
class ProfessionalTraderAI {
    constructor() {
        this.apiKey = '7e47aed16d534522a56be87f76f2029d';
        this.baseURL = 'https://api.twelvedata.com';
        this.timeframeSettings = {
            '1min':   { rsi: 10, rsiOB: 72, rsiOS: 28, macdFast: 6,  macdSlow: 14, macdSignal: 5,  stochasticK: 7, stochasticD: 3, stochasticOB: 80, stochasticOS: 20 },
            '5min':   { rsi: 11, rsiOB: 70, rsiOS: 30, macdFast: 10, macdSlow: 20, macdSignal: 7,  stochasticK: 9, stochasticD: 4, stochasticOB: 80, stochasticOS: 20 },
            '15min':  { rsi: 13, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 24, macdSignal: 8,  stochasticK: 12, stochasticD: 5, stochasticOB: 80, stochasticOS: 20 },
            '30min':  { rsi: 14, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 26, macdSignal: 9,  stochasticK: 14, stochasticD: 6, stochasticOB: 80, stochasticOS: 20 },
            '45min':  { rsi: 14, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 26, macdSignal: 9,  stochasticK: 14, stochasticD: 5, stochasticOB: 80, stochasticOS: 20 },
            '1h':     { rsi: 14, rsiOB: 70, rsiOS: 30, macdFast: 12, macdSlow: 26, macdSignal: 9,  stochasticK: 14, stochasticD: 6, stochasticOB: 80, stochasticOS: 20 }
        };
        this.currentData = null;
    }

    async analyzeMarket(pair, timeframe) {
        try {
            console.log(`بدء التحليل لـ ${pair} على الإطار ${timeframe}`);
            const data = await this.fetchRealTimeData(pair, timeframe);
            if (!data || !data.values || data.values.length === 0) {
                throw new Error('لا توجد بيانات كافية للتحليل');
            }
            console.log('تم جلب البيانات بنجاح:', data.values.length + ' شمعة');
            this.currentData = data.values;
            return this.professionalAnalysis(data.values, timeframe, pair);
        } catch (error) {
            console.error('خطأ في التحليل:', error);
            throw error;
        }
    }

    async fetchRealTimeData(pair, timeframe) {
        const symbol = this.formatSymbol(pair);
        
        // Map timeframes to API-compatible values
        let apiTimeframe = timeframe;
        // No special mapping needed for current timeframes
        
        const url = `${this.baseURL}/time_series?symbol=${symbol}&interval=${apiTimeframe}&outputsize=50&apikey=${this.apiKey}`;
        console.log(`جلب البيانات من: ${url}`);
        try {
            const response = await fetch(url);
            console.log('حالة الاستجابة:', response.status);
            
            if (!response.ok) {
                throw new Error(`فشل في جلب البيانات: ${response.status} ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('بيانات الاستجابة:', data);
            
            if (data.status === 'error') {
                throw new Error(data.message || 'خطأ في API');
            }
            
            if (!data.values || data.values.length === 0) {
                throw new Error('لا توجد بيانات متاحة للزوج المحدد');
            }
            
            // Validate data integrity
            const validData = data.values.filter(candle => 
                candle.open && candle.close && candle.high && candle.low &&
                !isNaN(parseFloat(candle.open)) && !isNaN(parseFloat(candle.close)) &&
                !isNaN(parseFloat(candle.high)) && !isNaN(parseFloat(candle.low))
            );
            
            if (validData.length === 0) {
                throw new Error('البيانات المستلمة غير صالحة');
            }
            
            // Sort data chronologically (oldest first)
            validData.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
            
            return { ...data, values: validData };
        } catch (error) {
            console.error('خطأ في جلب البيانات:', error);
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('فشل في الاتصال بخادم Twelve Data API. يرجى التحقق من اتصال الإنترنت.');
            }
            throw error;
        }
    }

    formatSymbol(pair) {
        const symbolMap = {
            'EUR/USD': 'EUR/USD', 'AUD/CAD': 'AUD/CAD', 'AUD/CHF': 'AUD/CHF', 'AUD/JPY': 'AUD/JPY',
            'AUD/NZD': 'AUD/NZD', 'AUD/USD': 'AUD/USD', 'CAD/CHF': 'CAD/CHF', 'CAD/JPY': 'CAD/JPY',
            'CHF/JPY': 'CHF/JPY', 'EUR/CHF': 'EUR/CHF', 'EUR/GBP': 'EUR/GBP', 'EUR/JPY': 'EUR/JPY',
            'EUR/NZD': 'EUR/NZD', 'GBP/AUD': 'GBP/AUD', 'GBP/JPY': 'GBP/JPY', 'GBP/USD': 'GBP/USD',
            'USD/CAD': 'USD/CAD', 'USD/CHF': 'USD/CHF', 'USD/JPY': 'USD/JPY', 'USD/INR': 'USD/INR',
            'USD/IDR': 'USD/IDR', 'USD/BDT': 'USD/BDT', 'USD/BRL': 'USD/BRL', 'USD/MXN': 'USD/MXN',
            'EUR/RUB': 'EUR/RUB', 'XAU/USD': 'XAU/USD',
            'USD/COP': 'USD/COP', 'USD/PKR': 'USD/PKR', 'USD/EGP': 'USD/EGP', 'USD/ARS': 'USD/ARS',
            'BTC/USD': 'BTC/USD', 'SOL/USD': 'SOL/USD', 'BNB/USD': 'BNB/USD', 'TON/USD': 'TON/USD', 'ADA/USD': 'ADA/USD', 'ETH/USD': 'ETH/USD',
            'META': 'META', 'AAPL': 'AAPL', 'MSFT': 'MSFT', 'TSLA': 'TSLA', 'AMZN': 'AMZN', 'V': 'V', 'MCD': 'MCD'
        };
        if (!symbolMap[pair]) throw new Error(`الزوج ${pair} غير مدعوم`);
        return symbolMap[pair];
    }

    professionalAnalysis(candles, timeframe, pair) {
        const settings = this.timeframeSettings[timeframe];
        
        // Use the most recent 50 candles for analysis
        let recentCandles = candles.slice(-50);
        
        console.log(`تحليل ${recentCandles.length} شمعة لـ ${pair}`);

        const candleAnalysis = this.analyzeCandles(recentCandles);
        const rsi = this.calculateRSI(recentCandles, settings.rsi, settings.rsiOB, settings.rsiOS);
        const macd = this.calculateMACD(recentCandles, settings.macdFast, settings.macdSlow, settings.macdSignal);
        const stochastic = this.calculateStochastic(recentCandles, settings.stochasticK, settings.stochasticD, settings.stochasticOB, settings.stochasticOS);
        const supportResistance = this.analyzeSupportResistance(recentCandles);
        const liquidityAnalysis = this.analyzeLiquidity(recentCandles);
        const ema = this.calculateEMALines(recentCandles);
        
        // Add trend analysis
        const trendAnalysis = this.analyzeTrend(recentCandles);
        
        // Add volatility analysis
        const volatility = this.calculateVolatility(recentCandles);

        return this.makeProfessionalDecision({
            candleAnalysis, rsi, macd, stochastic, supportResistance, liquidityAnalysis, ema, trendAnalysis, volatility, timeframe, pair
        });
    }

    analyzeCandles(candles) {
        let bullishCount = 0, bearishCount = 0, totalBodySize = 0, totalVolume = 0;
        candles.forEach(candle => {
            const open = parseFloat(candle.open), close = parseFloat(candle.close), high = parseFloat(candle.high), low = parseFloat(candle.low), volume = parseFloat(candle.volume || 0);
            const bodySize = Math.abs(close - open);
            totalBodySize += bodySize; totalVolume += volume;
            if (close > open) bullishCount++; else if (close < open) bearishCount++;
        });
        const avgBodySize = totalBodySize / candles.length;
        const avgVolume = totalVolume / candles.length;
        const bullishRatio = bullishCount / candles.length;
        const bearishRatio = bearishCount / candles.length;
        return { bullishRatio, bearishRatio, avgBodySize, avgVolume, strength: this.calculateStrength(bullishRatio, bearishRatio, avgBodySize) };
    }

    calculateStrength(bullishRatio, bearishRatio, avgBodySize) {
        const ratioDifference = Math.abs(bullishRatio - bearishRatio);
        const bodySizeThreshold = 0.0002;
        if (ratioDifference > 0.3 && avgBodySize > bodySizeThreshold * 2) return 'strong';
        if (ratioDifference > 0.15 && avgBodySize > bodySizeThreshold) return 'moderate';
        return 'weak';
    }

    calculateRSI(candles, period, overbought=70, oversold=30) {
        if (candles.length < period + 1) return { value: 50, signal: 'neutral' };
        const closes = candles.map(c => parseFloat(c.close));
        let gains = 0, losses = 0;
        for (let i = 1; i <= period; i++) {
            const difference = closes[i] - closes[i - 1];
            if (difference >= 0) gains += difference; else losses -= difference;
        }
        const avgGain = gains / period, avgLoss = losses / period;
        // Handle edge cases to prevent division by zero
        if (avgGain === 0 && avgLoss === 0) return { value: 50, signal: 'neutral' };
        if (avgLoss === 0) return { value: 100, signal: 'overbought' };
        if (avgGain === 0) return { value: 0, signal: 'oversold' };
        const rs = avgGain / avgLoss, rsi = 100 - (100 / (1 + rs));
        let signal = 'neutral'; if (rsi > overbought) signal = 'overbought'; else if (rsi < oversold) signal = 'oversold';
        return { value: Math.round(rsi * 100) / 100, signal };
    }

    calculateMACD(candles, fastPeriod, slowPeriod, signalPeriod) {
        const closes = candles.map(c => parseFloat(c.close));
        if (closes.length < slowPeriod) return { macdLine: 0, signalLine: 0, histogram: 0, signal: 'neutral' };
        const fastEMA = this.calculateEMA(closes, fastPeriod);
        const slowEMA = this.calculateEMA(closes, slowPeriod);
        const macdLine = fastEMA[fastEMA.length - 1] - slowEMA[slowEMA.length - 1];
        const macdValues = [];
        for (let i = 0; i < Math.min(fastEMA.length, slowEMA.length); i++) macdValues.push(fastEMA[i] - slowEMA[i]);
        const signalLineValues = this.calculateEMA(macdValues.slice(-signalPeriod * 3), signalPeriod);
        const signalLine = signalLineValues[signalLineValues.length - 1] || 0;
        const histogram = macdLine - signalLine;
        let signal = 'neutral'; if (macdLine > signalLine && histogram > 0) signal = 'bullish'; else if (macdLine < signalLine && histogram < 0) signal = 'bearish';
        return { macdLine: Math.round(macdLine * 10000) / 10000, signalLine: Math.round(signalLine * 10000) / 10000, histogram: Math.round(histogram * 10000) / 10000, signal };
    }

    calculateEMA(data, period) {
        if (data.length === 0) return [];
        const k = 2 / (period + 1);
        let ema = [data[0]];
        for (let i = 1; i < data.length; i++) ema.push(data[i] * k + ema[i - 1] * (1 - k));
        return ema;
    }

    calculateStochastic(candles, kPeriod, dPeriod, overbought=80, oversold=20) {
        if (candles.length < kPeriod) return { k: 50, signal: 'neutral' };
        const recent = candles.slice(-kPeriod);
        const currentClose = parseFloat(recent[recent.length - 1].close);
        const high = Math.max(...recent.map(c => parseFloat(c.high)));
        const low = Math.min(...recent.map(c => parseFloat(c.low)));
        if (high === low) return { k: 50, signal: 'neutral' };
        const k = ((currentClose - low) / (high - low)) * 100;
        let signal = 'neutral'; if (k > overbought) signal = 'overbought'; else if (k < oversold) signal = 'oversold';
        return { k: Math.round(k * 100) / 100, signal };
    }

    analyzeSupportResistance(candles) {
        const highs = candles.map(c => parseFloat(c.high));
        const lows = candles.map(c => parseFloat(c.low));
        const resistance = Math.max(...highs);
        const support = Math.min(...lows);
        const currentPrice = parseFloat(candles[candles.length - 1].close);
        
        // Prevent division by zero
        if (currentPrice === 0) {
            return {
                resistance: Math.round(resistance * 10000) / 10000,
                support: Math.round(support * 10000) / 10000,
                currentPrice: Math.round(currentPrice * 10000) / 10000,
                distanceToResistance: 0,
                distanceToSupport: 0,
                strength: 'weak'
            };
        }
        
        const distanceToResistance = ((resistance - currentPrice) / currentPrice) * 100;
        const distanceToSupport = ((currentPrice - support) / currentPrice) * 100;
        return {
            resistance: Math.round(resistance * 10000) / 10000,
            support: Math.round(support * 10000) / 10000,
            currentPrice: Math.round(currentPrice * 10000) / 10000,
            distanceToResistance: Math.round(distanceToResistance * 100) / 100,
            distanceToSupport: Math.round(distanceToSupport * 100) / 100,
            strength: this.calculateSupportResistanceStrength(distanceToResistance, distanceToSupport)
        };
    }

    calculateSupportResistanceStrength(distRes, distSup) {
        const minDist = Math.min(distRes, distSup);
        if (minDist < 0.3) return 'strong';
        if (minDist < 0.8) return 'moderate';
        return 'weak';
    }

    analyzeLiquidity(candles) {
        const volumes = candles.map(c => parseFloat(c.volume || 1));
        const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
        const currentVolume = volumes[volumes.length - 1];
        
        // Prevent division by zero
        if (avgVolume === 0) {
            return {
                volumeRatio: 0,
                liquidity: 'normal'
            };
        }
        
        const volumeRatio = currentVolume / avgVolume;
        return {
            volumeRatio: Math.round(volumeRatio * 100) / 100,
            liquidity: volumeRatio > 1.5 ? 'high' : volumeRatio < 0.5 ? 'low' : 'normal'
        };
    }
    
    analyzeTrend(candles) {
        if (candles.length < 2) return { direction: 'neutral', strength: 0 };
        
        const opens = candles.map(c => parseFloat(c.open));
        const closes = candles.map(c => parseFloat(c.close));
        
        // Calculate overall trend
        const firstPrice = (opens[0] + closes[0]) / 2;
        const lastPrice = (opens[opens.length - 1] + closes[closes.length - 1]) / 2;
        const priceChange = lastPrice - firstPrice;
        
        // Prevent division by zero
        if (firstPrice === 0) {
            return {
                direction: 'neutral',
                strength: 0,
                priceChange: 0
            };
        }
        
        const priceChangePercent = (priceChange / firstPrice) * 100;
        
        // Calculate trend strength (0-100)
        const volatility = this.calculateVolatility(candles);
        const strength = Math.min(100, Math.abs(priceChangePercent) * 10 + volatility.volatility * 2);
        
        let direction = 'neutral';
        if (priceChangePercent > 0.1) direction = 'bullish';
        else if (priceChangePercent < -0.1) direction = 'bearish';
        
        return {
            direction,
            strength: Math.round(strength),
            priceChange: Math.round(priceChangePercent * 100) / 100
        };
    }
    
    calculateVolatility(candles) {
        if (candles.length < 2) return { volatility: 0, atr: 0 };
        
        let totalRange = 0;
        let totalAtr = 0;
        
        for (let i = 1; i < candles.length; i++) {
            const prev = candles[i - 1];
            const current = candles[i];
            
            const high = parseFloat(current.high);
            const low = parseFloat(current.low);
            const prevClose = parseFloat(prev.close);
            
            // Calculate range
            const range = high - low;
            totalRange += range;
            
            // Calculate ATR (Average True Range)
            const tr1 = Math.abs(high - low);
            const tr2 = Math.abs(high - prevClose);
            const tr3 = Math.abs(low - prevClose);
            const trueRange = Math.max(tr1, tr2, tr3);
            totalAtr += trueRange;
        }
        
        const avgRange = totalRange / (candles.length - 1);
        const atr = totalAtr / (candles.length - 1);
        
        // Normalize volatility to 0-100 scale
        const currentPrice = parseFloat(candles[candles.length - 1].close);
        
        // Prevent division by zero
        if (currentPrice === 0) {
            return {
                volatility: 0,
                atr: Math.round(atr * 10000) / 10000
            };
        }
        
        const normalizedVolatility = (avgRange / currentPrice) * 10000;
        
        return {
            volatility: Math.round(normalizedVolatility),
            atr: Math.round(atr * 10000) / 10000
        };
    }

    calculateEMALines(candles) {
        const closes = candles.map(c => parseFloat(c.close));
        // Calculate EMA 9 and EMA 20 for short-term analysis
        const ema9 = this.calculateEMA(closes, 9);
        const ema20 = this.calculateEMA(closes, 20);
        
        // Get the latest values
        const latestEma9 = ema9[ema9.length - 1] || 0;
        const latestEma20 = ema20[ema20.length - 1] || 0;
        
        // Determine trend direction
        let trend = 'neutral';
        if (latestEma9 > latestEma20) trend = 'bullish';
        else if (latestEma9 < latestEma20) trend = 'bearish';
        
        return {
            ema9: Math.round(latestEma9 * 10000) / 10000,
            ema20: Math.round(latestEma20 * 10000) / 10000,
            trend
        };
    }

    makeProfessionalDecision(analysis) {
        const { candleAnalysis, rsi, macd, stochastic, supportResistance, liquidityAnalysis, ema, trendAnalysis, volatility, timeframe, pair } = analysis;
        let score = 0;
        const reasons = [];

        // Add timeframe-specific analysis
        const timeframeInfo = {
            '1min': 'تحليل دقيق للسوق اللحظي',
            '5min': 'تحليل سلوك الشموع السريع والتغير اللحظي في الزخم',
            '15min': 'تحليل هيكلي لتوازن الاتجاه والمناطق السعرية',
            '30min': 'دراسة الاتجاهات العامة واكتشاف التحولات التدريجية في الزخم',
            '45min': 'تحليل متوسط المدى مع دمج إشارات القوة والانعكاس',
            '1h': 'تحليل الاتجاه الرئيسي ومناطق الانعكاس الكبرى'
        };

        // Special handling for 1min timeframe
        if (timeframe === '1min') {
            // For 1min, we focus on immediate momentum and micro price action
            if (macd.signal === 'bullish') { score += 30; reasons.push('📈 زخم صاعد قوي (MACD)'); }
            else if (macd.signal === 'bearish') { score -= 30; reasons.push('📉 زخم هابط قوي (MACD)'); }
            
            if (rsi.signal === 'oversold') { score += 25; reasons.push(`🔄 RSI في منطقة ذروة البيع (${rsi.value})`); }
            else if (rsi.signal === 'overbought') { score -= 25; reasons.push(`🔄 RSI في منطقة ذروة الشراء (${rsi.value})`); }
            
            if (stochastic.signal === 'oversold') { score += 15; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع (${stochastic.k})`); }
            else if (stochastic.signal === 'overbought') { score -= 15; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء (${stochastic.k})`); }
            
            if (ema && ema.trend === 'bullish') { score += 20; reasons.push(`📊 اتجاه صاعد (EMA)`); }
            else if (ema && ema.trend === 'bearish') { score -= 20; reasons.push(`📊 اتجاه هابط (EMA)`); }
            
            // Add trend analysis for 1min
            if (trendAnalysis.direction === 'bullish') { score += 15; reasons.push(`🧭 اتجاه صاعد قوي (${trendAnalysis.priceChange}%)`); }
            else if (trendAnalysis.direction === 'bearish') { score -= 15; reasons.push(`🧭 اتجاه هابط قوي (${trendAnalysis.priceChange}%)`); }
        } else {
            // Candlestick analysis
            if (candleAnalysis.strength === 'strong') {
                if (candleAnalysis.bullishRatio > 0.6) { score += 35; reasons.push('🔵 قوة شراء قوية في تشكيل الشموع'); }
                else if (candleAnalysis.bearishRatio > 0.6) { score -= 35; reasons.push('🔴 ضغط بيع قوي في تشكيل الشموع'); }
            } else if (candleAnalysis.strength === 'moderate') {
                if (candleAnalysis.bullishRatio > 0.55) { score += 20; reasons.push('🔵 إشارات شراء معتدلة في الشموع'); }
                else if (candleAnalysis.bearishRatio > 0.55) { score -= 20; reasons.push('🔴 إشارات بيع معتدلة في الشموع'); }
            }

            // RSI analysis with timeframe-specific thresholds
            if (rsi.signal === 'oversold') { score += 20; reasons.push(`🔄 RSI في منطقة ذروة البيع (${rsi.value})`); }
            else if (rsi.signal === 'overbought') { score -= 20; reasons.push(`🔄 RSI في منطقة ذروة الشراء (${rsi.value})`); }
            else reasons.push(`🔄 RSI في منطقة محايدة (${rsi.value})`);

            // MACD analysis
            if (macd.signal === 'bullish') { score += 25; reasons.push('📈 MACD يؤكد الاتجاه الصاعد'); }
            else if (macd.signal === 'bearish') { score -= 25; reasons.push('📉 MACD يؤكد الاتجاه الهابط'); }
            else reasons.push('📊 MACD في حالة اتزان');

            // Stochastic analysis
            if (stochastic.signal === 'oversold') { score += 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالبيع (${stochastic.k})`); }
            else if (stochastic.signal === 'overbought') { score -= 10; reasons.push(`⚡ Stochastic في منطقة التشبع بالشراء (${stochastic.k})`); }

            // Liquidity analysis
            if (liquidityAnalysis.liquidity === 'high') { score += 10; reasons.push('💧 سيولة عالية تدعم حركة السعر'); }
            else if (liquidityAnalysis.liquidity === 'low') { score -= 10; reasons.push('💧 سيولة منخفضة تشير إلى حذر السوق'); }

            // EMA analysis for short timeframes
            if (ema && timeframe === '1min') {
                if (ema.trend === 'bullish') { score += 15; reasons.push(`📊 EMA 9(${ema.ema9}) > EMA 20(${ema.ema20}) يشير إلى اتجاه صاعد`); }
                else if (ema.trend === 'bearish') { score -= 15; reasons.push(`📊 EMA 9(${ema.ema9}) < EMA 20(${ema.ema20}) يشير إلى اتجاه هابط`); }
            }

            // Support/Resistance analysis
            if (supportResistance.strength === 'strong') {
                if (supportResistance.distanceToSupport < 0.3) { score += 10; reasons.push('💰 قريب من مستوى دعم قوي'); }
                else if (supportResistance.distanceToResistance < 0.3) { score -= 10; reasons.push('💰 قريب من مستوى مقاومة قوي'); }
            }
            
            // Trend analysis
            if (trendAnalysis.direction === 'bullish') { score += 15; reasons.push(`🧭 اتجاه صاعد (${trendAnalysis.priceChange}%)`); }
            else if (trendAnalysis.direction === 'bearish') { score -= 15; reasons.push(`🧭 اتجاه هابط (${trendAnalysis.priceChange}%)`); }
            
            // Volatility analysis
            if (volatility.volatility > 50) { score -= 5; reasons.push(`⚠️ تقلب عالي (${volatility.volatility})`); }
            else if (volatility.volatility < 20) { score += 5; reasons.push(`🔒 استقرار عالي (${volatility.volatility})`); }
        }

        let recommendation, confidence, className;
        if (score >= 25) {
            recommendation = 'شراء 🔵'; className = 'buy'; confidence = Math.min(95, 55 + Math.abs(score));
            reasons.unshift(`🎯 تحليل متعمق يشير إلى فرصة شراء قوية (${timeframeInfo[timeframe]})`);
        } else if (score <= -25) {
            recommendation = 'بيع 🔴'; className = 'sell'; confidence = Math.min(95, 55 + Math.abs(score));
            reasons.unshift(`🎯 تحليل متعمق يشير إلى فرصة بيع قوية (${timeframeInfo[timeframe]})`);
        } else {
            recommendation = 'انتظار ⚪'; className = 'wait'; confidence = Math.max(40, 100 - Math.abs(score));
            reasons.unshift(`🎯 السوق في حالة اتزان - الانتظار أفضل خيار (${timeframeInfo[timeframe]})`);
        }

        return {
            recommendation, confidence: Math.round(confidence), className, reasons,
            timestamp: new Date().toLocaleString('ar-EG'), pair, timeframe, currentPrice: supportResistance.currentPrice,
            details: {
                price: supportResistance.currentPrice, candleStrength: candleAnalysis.strength,
                rsiValue: rsi.value, macdSignal: macd.signal, stochasticValue: stochastic.k,
                supportResistanceStrength: supportResistance.strength, liquidity: liquidityAnalysis.liquidity,
                emaTrend: ema ? ema.trend : 'N/A', trendDirection: trendAnalysis.direction,
                trendStrength: trendAnalysis.strength, volatility: volatility.volatility
            }
        };
    }

    async testAPI() {
        try {
            const testUrl = `${this.baseURL}/time_series?symbol=EUR/USD&interval=1min&outputsize=1&apikey=${this.apiKey}`;
            console.log('اختبار الاتصال بـ API:', testUrl);
            const response = await fetch(testUrl);
            console.log('حالة اختبار API:', response.status);
            
            if (!response.ok) {
                console.error('خطأ في اختبار API:', response.status, response.statusText);
                return false;
            }
            
            const data = await response.json();
            console.log('بيانات اختبار API:', data);
            return data.status !== 'error';
        } catch (error) {
            console.error('خطأ في اختبار API:', error);
            return false;
        }
    }

    createPriceChart(canvasId, candles, pair) {
        const chartElement = document.getElementById('priceChart');
        if (!chartElement) return;
        chartElement.innerHTML = '';
        const canvas = document.createElement('canvas');
        canvas.width = chartElement.offsetWidth;
        canvas.height = chartElement.offsetHeight;
        canvas.id = 'priceCanvas';
        chartElement.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        const width = canvas.width, height = canvas.height;
        ctx.clearRect(0, 0, width, height);
        if (!candles || candles.length < 2) {
            this.showChartPlaceholder(ctx, width, height, 'لا توجد بيانات كافية للرسم البياني');
            return;
        }
        try {
            // Use candlestick data for more realistic chart
            const opens = candles.map(c => parseFloat(c.open));
            const highs = candles.map(c => parseFloat(c.high));
            const lows = candles.map(c => parseFloat(c.low));
            const closes = candles.map(c => parseFloat(c.close));
            
            const maxPrice = Math.max(...highs), minPrice = Math.min(...lows), priceRange = maxPrice - minPrice;
            const firstPrice = closes[closes.length - 1], lastPrice = closes[0];
            
            // Prevent division by zero
            let priceChange = 0;
            if (firstPrice !== 0) {
                priceChange = ((lastPrice - firstPrice) / firstPrice) * 100;
            }
            
            this.updateChartInfo(pair, priceChange, minPrice, maxPrice);
            
            const padding = 40, chartWidth = width - 2 * padding, chartHeight = height - 2 * padding;
            const candleWidth = Math.max(2, chartWidth / closes.length - 1);
            
            // Draw background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(0, 0, width, height);
            
            // Draw grid lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            for (let i = 0; i <= 5; i++) {
                const y = padding + (i * chartHeight / 5);
                ctx.beginPath();
                ctx.moveTo(padding, y);
                ctx.lineTo(width - padding, y);
                ctx.stroke();
                const price = maxPrice - (i * priceRange / 5);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.font = '12px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(price.toFixed(4), 5, y + 4);
            }
            
            // Draw candlesticks
            for (let i = 0; i < closes.length; i++) {
                const x = padding + (i * chartWidth / closes.length) + candleWidth / 2;
                
                // Draw high-low line
                let highY = padding + chartHeight;
                let lowY = padding + chartHeight;
                
                // Prevent division by zero
                if (priceRange !== 0) {
                    highY = padding + chartHeight - ((highs[i] - minPrice) / priceRange * chartHeight);
                    lowY = padding + chartHeight - ((lows[i] - minPrice) / priceRange * chartHeight);
                }
                
                ctx.strokeStyle = closes[i] >= opens[i] ? '#10b981' : '#ef4444';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x, highY);
                ctx.lineTo(x, lowY);
                ctx.stroke();
                
                // Draw candle body
                let openY = padding + chartHeight;
                let closeY = padding + chartHeight;
                
                // Prevent division by zero
                if (priceRange !== 0) {
                    openY = padding + chartHeight - ((opens[i] - minPrice) / priceRange * chartHeight);
                    closeY = padding + chartHeight - ((closes[i] - minPrice) / priceRange * chartHeight);
                }
                const topY = Math.min(openY, closeY);
                const bottomY = Math.max(openY, closeY);
                const bodyHeight = Math.max(1, bottomY - topY);
                
                ctx.fillStyle = closes[i] >= opens[i] ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)';
                ctx.fillRect(x - candleWidth / 2, topY, candleWidth, bodyHeight);
                
                // Draw border
                ctx.strokeStyle = closes[i] >= opens[i] ? '#10b981' : '#ef4444';
                ctx.lineWidth = 1;
                ctx.strokeRect(x - candleWidth / 2, topY, candleWidth, bodyHeight);
            }
            
            // Draw price change indicator
            ctx.fillStyle = priceChange >= 0 ? '#10b981' : '#ef4444';
            const pointIndices = [0, Math.floor(closes.length / 2), closes.length - 1];
            pointIndices.forEach(i => {
                let x = padding;
                let y = padding + chartHeight;
                
                // Prevent division by zero
                if (priceRange !== 0) {
                    x = padding + (i * chartWidth / closes.length) + candleWidth / 2;
                    y = padding + chartHeight - ((closes[i] - minPrice) / priceRange * chartHeight);
                } else {
                    x = padding + (i * chartWidth / closes.length) + candleWidth / 2;
                }
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.font = '11px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(closes[i].toFixed(4), x, y - 10);
                ctx.fillStyle = priceChange >= 0 ? '#10b981' : '#ef4444';
            });
        } catch (error) {
            console.error('خطأ في رسم البياني:', error);
            this.showChartPlaceholder(ctx, width, height, 'خطأ في عرض الرسم البياني');
        }
    }

    updateChartInfo(pair, priceChange, minPrice, maxPrice) {
        try {
            const chartTitle = document.getElementById('chartTitle');
            const priceChangeElement = document.getElementById('priceChange');
            const priceRangeElement = document.getElementById('priceRange');
            if (chartTitle) chartTitle.textContent = `الرسم البياني - ${pair}`;
            if (priceChangeElement) {
                priceChangeElement.innerHTML = `التغير: <span class="price-change ${priceChange >= 0 ? 'price-up' : 'price-down'}">${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%</span>`;
            }
            if (priceRangeElement) {
                priceRangeElement.textContent = `النطاق: ${minPrice.toFixed(4)} - ${maxPrice.toFixed(4)}`;
            }
        } catch (error) {
            console.error('خطأ في تحديث معلومات الرسم البياني:', error);
        }
    }

    showChartPlaceholder(ctx, width, height, message) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(message, width / 2, height / 2);
    }
}

// ==========================
// UI Controller
// ==========================
document.addEventListener('DOMContentLoaded', async function() {
    const traderAI = new ProfessionalTraderAI();
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingElement = document.getElementById('loading');
    const resultElement = document.getElementById('analysisResult');
    const chartContainer = document.getElementById('chartContainer');
    const apiKeyInput = document.getElementById('apiKey');
    const saveApiBtn = document.getElementById('saveApiBtn');
    const apiTimestamp = document.getElementById('apiTime');
    const apiStatus = document.getElementById('apiStatus');
    const apiConnectionStatus = document.getElementById('apiConnectionStatus');
    const currencyPairSelect = document.getElementById('currencyPair');
    const timeFrameSelect = document.getElementById('timeFrame');

    function hideRecommendation() {
        resultElement.innerHTML = `
            <p>اختر زوج العملة والإطار الزمني ثم اضغط على "ابدأ التحليل الذكي"</p>
            <p style="font-size: 0.9rem; opacity: 0.7; margin-top: 10px;">
                يتم التحليل باستخدام بيانات حقيقية من Twelve Data API
            </p>
        `;
        chartContainer.classList.add('hidden');
    }

    currencyPairSelect.addEventListener('change', hideRecommendation);
    timeFrameSelect.addEventListener('change', hideRecommendation);

    async function testConnection() {
        apiStatus.innerHTML = '🔄 جاري التحقق من اتصال API...';
        apiConnectionStatus.textContent = 'جارٍ التحقق...';
        apiConnectionStatus.className = '';
        
        const isConnected = await traderAI.testAPI();
        if (isConnected) {
            apiStatus.innerHTML = '✅ اتصال API نشط وجاهز للعمل';
            apiStatus.style.color = 'var(--success)';
            apiConnectionStatus.textContent = 'متصل';
            apiConnectionStatus.className = 'connected';
        } else {
            apiStatus.innerHTML = '❌ مشكلة في اتصال API - يرجى التحقق من المفتاح';
            apiStatus.style.color = 'var(--danger)';
            apiConnectionStatus.textContent = 'غير متصل';
            apiConnectionStatus.className = 'disconnected';
        }
    }

    await testConnection();
    apiTimestamp.textContent = new Date().toLocaleString('ar-EG');
    
    // Periodically check API connection status
    setInterval(async () => {
        await testConnection();
    }, 30000); // Check every 30 seconds

    analyzeBtn.addEventListener('click', async function() {
        const pair = currencyPairSelect.value;
        const timeframe = timeFrameSelect.value;
        analyzeBtn.disabled = true;
        loadingElement.style.display = 'block';
        resultElement.style.display = 'none';
        chartContainer.classList.add('hidden');

        try {
            const analysis = await traderAI.analyzeMarket(pair, timeframe);
            displayAnalysisResult(analysis);
            if (traderAI.currentData && analysis.currentPrice) {
                traderAI.createPriceChart('priceChart', traderAI.currentData, pair);
                chartContainer.classList.remove('hidden');
            }
        } catch (error) {
            console.error('خطأ في التحليل:', error);
            let errorMessage = error.message;
            let errorDetails = '';
            
            // Provide more specific error messages
            if (errorMessage.includes('API') || errorMessage.includes('اتصال')) {
                errorMessage = 'فشل في الاتصال بخادم Twelve Data API';
                errorDetails = `
                    <p style="font-size: 0.9rem; margin-top: 10px;">
                        يرجى التأكد من:
                        <br>• صحة مفتاح API
                        <br>• أن الزوج مدعوم في Twelve Data
                        <br>• توفر البيانات للزوج المحدد
                        <br>• اتصال الإنترنت يعمل بشكل صحيح
                    </p>
                `;
            } else if (errorMessage.includes('بيانات')) {
                errorMessage = 'لا توجد بيانات كافية للتحليل';
                errorDetails = `
                    <p style="font-size: 0.9rem; margin-top: 10px;">
                        قد يكون السبب:
                        <br>• عدم توفر بيانات حقيقية لهذا الزوج في الوقت الحالي
                        <br>• مشكلة مؤقتة في مصدر البيانات
                        <br>• اختيار إطار زمني غير مدعوم
                    </p>
                `;
            } else if (errorMessage.includes('غير مدعوم')) {
                errorMessage = 'الزوج المالي المحدد غير مدعوم';
                errorDetails = `
                    <p style="font-size: 0.9rem; margin-top: 10px;">
                        يرجى اختيار زوج عملة مختلف من القائمة المتوفرة
                    </p>
                `;
            } else {
                errorMessage = 'حدث خطأ غير متوقع أثناء التحليل';
                errorDetails = `
                    <p style="font-size: 0.9rem; margin-top: 10px;">
                        يرجى المحاولة مرة أخرى لاحقًا أو التواصل مع الدعم الفني
                    </p>
                `;
            }
            
            resultElement.innerHTML = `
                <div class="error-message">
                    <h3>❌ خطأ في التحليل</h3>
                    <p>${errorMessage}</p>
                    ${errorDetails}
                    <p style="font-size: 0.8rem; margin-top: 15px; color: #aaa;">
                        ملاحظة: تحليل 1 دقيقة يستخدم بيانات دقيقة واحدة مع استراتيجية خاصة
                    </p>
                </div>
            `;
            resultElement.style.display = 'block';
        } finally {
            analyzeBtn.disabled = false;
            loadingElement.style.display = 'none';
        }
    });

    saveApiBtn.addEventListener('click', async function() {
        const newApiKey = apiKeyInput.value.trim();
        if (newApiKey) {
            traderAI.apiKey = newApiKey;
            apiTimestamp.textContent = new Date().toLocaleString('ar-EG');
            saveApiBtn.textContent = '✓ جاري الاختبار...';
            saveApiBtn.style.background = 'var(--warning)';
            await testConnection();
            setTimeout(() => {
                saveApiBtn.textContent = 'حفظ المفتاح';
                saveApiBtn.style.background = '';
            }, 2000);
        }
    });

    function displayAnalysisResult(analysis) {
        resultElement.innerHTML = `
            <div class="recommendation ${analysis.className}">
                ${analysis.recommendation}
            </div>
            <div class="confidence">
                نسبة الثقة: ${analysis.confidence}%
            </div>
            <div class="current-price">
                السعر الحالي: ${analysis.currentPrice}
            </div>
            <div class="analysis-details">
                <h4>📊 تحليل ${analysis.pair} - الإطار الزمني: ${analysis.timeframe}</h4>
                ${analysis.reasons.map(reason => `
                    <div class="detail-item">
                        <span>${reason}</span>
                    </div>
                `).join('')}
                <div class="analysis-summary">
                    <h5>📈 ملخص التحليل الفني</h5>
                    <div class="summary-grid">
                        <div class="summary-item">
                            <span class="summary-label">RSI:</span>
                            <span class="summary-value">${analysis.details.rsiValue}</span>
                        </div>
                        <div class="summary-item">
                            <span class="summary-label">MACD:</span>
                            <span class="summary-value">${analysis.details.macdSignal}</span>
                        </div>
                        <div class="summary-item">
                            <span class="summary-label">Stochastic:</span>
                            <span class="summary-value">${analysis.details.stochasticValue}</span>
                        </div>
                        <div class="summary-item">
                            <span class="summary-label">الاتجاه:</span>
                            <span class="summary-value">${analysis.details.trendDirection || 'غير متوفر'}</span>
                        </div>
                    </div>
                </div>
                <div class="timestamp">
                    آخر تحديث: ${analysis.timestamp}
                </div>
            </div>
        `;
        resultElement.style.display = 'block';
    }
});
