/* Quantitative Finance Club TU Darmstadt: curriculum.
   Lesson text lives in content/<module>.js and is loaded on demand.
   Idea: start where the money is (what gets traded), learn the tools as the market asks for them,
   and close every stage with a real competition checkpoint. */
window.QFC = {
  written: ["calculus", "python-foundations", "instrument-map"],
  writtenProjects: [],
  programs: [
    { id: "finance", slug: "markets", name: "Markets", short: "Markets", weeks: 14, glyph: "$",
      blurb: "What is traded, how an exchange matches orders, why prices are tied together, and how a desk quotes and manages risk.",
      tags: ["Instruments", "Order books", "Arbitrage", "Market making", "Options", "Risk"] },
    { id: "code", slug: "programming", name: "Programming", short: "Code", weeks: 16, glyph: "{ }",
      blurb: "Python from the first line to clean data, time series, honest backtests and bots that survive competition rules.",
      tags: ["Python", "NumPy and pandas", "Data cleaning", "Time series", "Backtesting"] },
    { id: "math", slug: "mathematics", name: "Mathematics", short: "Math", weeks: 16, glyph: "∫",
      blurb: "The mathematics behind every price and every bet: change, chance, matrices, estimation and optimal decisions.",
      tags: ["Calculus", "Probability", "Linear algebra", "Statistics", "Optimization"] }
  ],

  stages: ["Read the market", "Measure it", "Find an edge", "Build a strategy", "Compete"],

  /* every stage ends with a real competition task */
  checkpoints: [
    "A Kaggle getting-started competition, end to end",
    "Replay round 1 of an archived IMC Prosperity edition",
    "Submit a first alpha on WorldQuant BRAIN",
    "Play a full archived Prosperity edition as a team",
    "A live competition: IMC Prosperity or Rotman"
  ],

  modules: [
    /* ---------- MARKETS ---------- */
    { slug: "instrument-map", program: "finance", stage: 0, n: 1, title: "What Gets Traded", hours: 10, level: "Beginner",
      desc: "Stocks, bonds, funds, futures, options, swaps, FX and perpetuals: what each one pays, who takes the other side and how it can go wrong.",
      prereq: [],
      lessons: [
        ["what-you-own", "What You Actually Own", "Instruments as contracts: cash flows owed and risks carried", 30],
        ["stocks", "Stocks", "Equity, dividends and what drives a share price", 35],
        ["bonds", "Bonds", "Coupons, maturity and the price-yield seesaw", 40],
        ["indices-and-etfs", "Indices & ETFs", "Building and weighting baskets, and how funds track them", 35],
        ["futures-and-forwards", "Futures & Forwards", "Locking in a price today for a trade later", 40],
        ["options", "Options", "Calls, puts and paying for a right rather than an obligation", 45],
        ["swaps-fx-perps", "Swaps, FX & Crypto Perps", "Exchanging cash flows, currencies and never-expiring futures", 45]
      ] },
    { slug: "exchanges", program: "finance", stage: 1, n: 2, title: "How Exchanges Work", hours: 9, level: "Beginner",
      desc: "The limit order book from the inside: who posts, who takes, how orders are matched and what the book tells you before the price moves.",
      prereq: ["instrument-map"],
      lessons: [
        ["the-order-book", "The Order Book", "Bids, asks and the queue behind every price", 30],
        ["order-types", "Order Types", "Limit, market, stop and what each one promises", 30],
        ["matching", "Matching and Priority", "Price first, then time, and why your place in line matters", 35],
        ["spread-depth-imbalance", "Spread, Depth and Imbalance", "Reading pressure from the shape of the book", 40],
        ["makers-and-takers", "Makers and Takers", "Who provides liquidity, who pays for it and why both exist", 35]
      ], project: "book-replay" },
    { slug: "arbitrage", program: "finance", stage: 2, n: 3, title: "Arbitrage and Fair Value", hours: 11, level: "Intermediate",
      desc: "Why two prices that should agree almost always do, how to compute what they should be, and what is left to trade when they don't.",
      prereq: ["exchanges", "calculus"],
      lessons: [
        ["law-of-one-price", "The Law of One Price", "Same cash flows, same price, or someone gets paid", 30],
        ["forwards-and-carry", "Forwards and the Cost of Carry", "Spot, interest and storage add up to a forward price", 40],
        ["put-call-parity", "Put-Call Parity", "Three instruments that must stay in line", 35],
        ["baskets-and-etfs", "Baskets Against Their Parts", "When an ETF drifts away from what it holds", 40],
        ["fx-and-interest-parity", "Currencies and Interest Parity", "Exchange rates tied together by interest rates", 35]
      ] },
    { slug: "market-making", program: "finance", stage: 3, n: 4, title: "Market Making", hours: 12, level: "Intermediate",
      desc: "Quoting both sides for a living: estimating fair value, skewing for inventory and not getting picked off by better-informed traders.",
      prereq: ["arbitrage", "probability"],
      lessons: [
        ["fair-value-estimates", "Estimating Fair Value", "Mid, microprice and a smoothed view of the price", 35],
        ["quoting-and-inventory", "Quotes and Inventory", "Where to quote and how to lean when you hold too much", 40],
        ["adverse-selection", "Adverse Selection", "Why the fills you get are the ones you did not want", 35],
        ["limits-and-risk", "Position Limits and Risk", "Staying inside the rules when the market runs", 30],
        ["pnl-attribution", "Where the P&L Came From", "Spread earned, inventory moves and fees, separated", 35]
      ], project: "mm-bot" },
    { slug: "portfolio-risk", program: "finance", stage: 3, n: 5, title: "Portfolios and Risk", hours: 11, level: "Intermediate",
      desc: "Combining positions so the whole is safer than its parts, measuring what can go wrong and sizing bets so a bad run does not end the game.",
      prereq: ["linear-algebra", "probability"],
      lessons: [
        ["diversification", "Diversification", "Why adding a risky asset can lower risk", 30],
        ["mean-variance", "Mean and Variance Together", "The trade-off every allocation makes", 40],
        ["risk-measures", "Volatility, VaR and Expected Shortfall", "Three ways to put a number on a bad day", 40],
        ["drawdowns-and-sizing", "Drawdowns and Bet Sizing", "Kelly, fractions of Kelly and surviving a losing streak", 40],
        ["factor-exposure", "Factor Exposure", "Finding the hidden bets inside a portfolio", 35]
      ], project: "risk-report" },
    { slug: "options-volatility", program: "finance", stage: 3, n: 6, title: "Options and Volatility", hours: 12, level: "Advanced",
      desc: "Pricing and hedging options, reading implied volatility and understanding what you really trade when you trade an option.",
      prereq: ["arbitrage", "probability"],
      lessons: [
        ["payoffs-and-greeks", "Payoffs and Sensitivities", "Delta, gamma, theta and vega without the mystery", 40],
        ["black-scholes-intuition", "The Black-Scholes Idea", "A price from a hedge, not from a forecast", 45],
        ["implied-volatility", "Implied Volatility and the Smile", "Reading the market's view from option prices", 40],
        ["delta-hedging", "Hedging in Practice", "Rebalancing, costs and the gamma-theta trade", 40],
        ["trading-volatility", "Trading Volatility", "Being long or short movement itself", 35]
      ], project: "hedge-sim" },
    { slug: "rates-credit", program: "finance", stage: 4, n: 7, title: "Interest Rates and Credit", hours: 10, soon: true,
      desc: "Yield curves, duration, swaps and the price of default risk.", prereq: ["arbitrage"], lessons: [] },
    { slug: "systematic-desks", program: "finance", stage: 4, n: 8, title: "How Systematic Desks Earn", hours: 8, soon: true,
      desc: "Market making, statistical arbitrage, trend and carry: where the money comes from and what each business needs.", prereq: ["market-making"], lessons: [] },

    /* ---------- PROGRAMMING ---------- */
    { slug: "python-foundations", program: "code", stage: 0, n: 1, title: "Python from Zero", hours: 12, level: "Beginner",
      desc: "Python from zero: values and types, control flow, functions, data structures, and first quant-flavoured programs.",
      prereq: [],
      lessons: [
        ["variables-and-data-types", "Variables & Data Types", "Numbers, strings, booleans and why types matter", 12],
        ["control-flow", "Control Flow", "Making decisions and repeating work", 30],
        ["functions", "Functions", "Packaging logic so you can reuse and test it", 35],
        ["data-structures", "Data Structures", "Lists, dicts, sets and comprehensions", 40],
        ["python-for-quant-problems", "Python for Quant Problems", "Small, complete programs on real finance questions", 45]
      ] },
    { slug: "arrays-and-tables", program: "code", stage: 1, n: 2, title: "Arrays and Tables", hours: 12, level: "Beginner",
      desc: "NumPy and pandas: replacing loops with array operations and handling price tables indexed by time.",
      prereq: ["python-foundations"],
      lessons: [
        ["arrays", "Arrays and Vectorisation", "One operation on a million numbers at once", 35],
        ["dataframes", "DataFrames", "Rows, columns and an index that means something", 35],
        ["time-indexes", "Working with Time", "Timestamps, resampling and trading calendars", 40],
        ["groupby-and-joins", "Grouping and Joining", "Combining tables without losing or duplicating rows", 40],
        ["plotting-markets", "Plotting a Market", "Prices, returns and distributions you can read at a glance", 30]
      ] },
    { slug: "clean-data", program: "code", stage: 2, n: 3, title: "Clean Market Data", hours: 10, level: "Intermediate",
      desc: "Where market data comes from, everything that is wrong with it, and a script that turns it into a dataset you can trust.",
      prereq: ["arrays-and-tables"],
      lessons: [
        ["data-sources", "Where Data Comes From", "Exchanges, vendors, competition files and their quirks", 30],
        ["gaps-and-outliers", "Gaps and Outliers", "Missing bars, bad ticks and how to tell them apart", 35],
        ["corporate-actions", "Splits and Dividends", "Adjusting history so returns stay honest", 35],
        ["storing-data", "Storing Data", "CSV, Parquet and keeping raw and clean apart", 30],
        ["reproducible-pipeline", "A Reproducible Pipeline", "One command from raw files to a clean dataset", 40]
      ], project: "clean-prices" },
    { slug: "time-series", program: "code", stage: 2, n: 4, title: "Time Series in Python", hours: 12, level: "Intermediate",
      desc: "Returns, memory and mean reversion: the questions you ask of a price series before you trade it.",
      prereq: ["arrays-and-tables", "statistics"],
      lessons: [
        ["returns", "Simple and Log Returns", "Which one to use and when it matters", 30],
        ["autocorrelation", "Autocorrelation", "Does today say anything about tomorrow?", 35],
        ["stationarity", "Stationarity", "Series you can model and series you cannot", 40],
        ["mean-reversion-cointegration", "Mean Reversion and Cointegration", "Two prices that wander together", 45],
        ["rolling-estimates", "Rolling Estimates", "Means, volatilities and betas that change over time", 35]
      ], project: "pairs-signal" },
    { slug: "backtesting", program: "code", stage: 3, n: 5, title: "Honest Backtests", hours: 12, level: "Intermediate",
      desc: "Testing a strategy on the past without fooling yourself: biases, costs, walk-forward testing and a report others can check.",
      prereq: ["time-series", "clean-data"],
      lessons: [
        ["two-kinds-of-backtest", "Vectorised and Event-Driven", "Two ways to replay history and when to use each", 35],
        ["biases", "Look-Ahead and Survivorship", "The two mistakes that make every strategy look good", 40],
        ["costs-and-slippage", "Costs and Slippage", "What the fills really cost", 35],
        ["walk-forward", "Walk-Forward Testing", "Train on the past, test on what came after, repeat", 40],
        ["reporting", "A Report Someone Can Check", "Sharpe, drawdown, turnover and the assumptions behind them", 30]
      ] },
    { slug: "ml-markets", program: "code", stage: 4, n: 6, title: "Machine Learning on Market Data", hours: 14, soon: true,
      desc: "Features, labels and validation for noisy financial data, without leaking the future into the past.", prereq: ["backtesting", "statistics"], lessons: [] },
    { slug: "competition-engineering", program: "code", stage: 4, n: 7, title: "Competition Engineering", hours: 8, soon: true,
      desc: "Bots that survive the rules: position limits, saved state, time limits, logging and replaying your own submissions.", prereq: ["backtesting"], lessons: [] },

    /* ---------- MATHEMATICS ---------- */
    { slug: "calculus", program: "math", stage: 0, n: 1, title: "Calculus", hours: 12, level: "Beginner",
      desc: "Single-variable calculus with a trader's eye: when formulas behave, how sensitive a P&L is to one input, and how to add up continuous change.",
      prereq: [],
      lessons: [
        ["limits-and-continuity", "Limits & Continuity", "What a formula is approaching, and why risk systems quietly depend on it", 12],
        ["the-derivative", "The Derivative", "Rates of change, slopes and the sensitivity of a position to one input", 60],
        ["the-integral", "The Integral", "Adding up continuous change, by hand and numerically", 50],
        ["applications-in-finance", "Applications of Calculus in Finance", "Compounding, log returns and growth over time", 50]
      ], project: "growth-and-sizing" },
    { slug: "probability", program: "math", stage: 1, n: 2, title: "Probability for Trading", hours: 14, level: "Beginner",
      desc: "Chance as a working tool: odds, conditional bets, expected value and why averages settle down while single outcomes don't.",
      prereq: ["calculus"],
      lessons: [
        ["events-and-odds", "Events and Odds", "Counting outcomes and turning prices into probabilities", 30],
        ["conditioning-and-bayes", "Conditioning and Bayes", "Updating a view when new information arrives", 40],
        ["random-variables", "Random Variables", "Attaching numbers to outcomes", 35],
        ["expected-value", "Expected Value and Variance", "What a bet is worth and how much it swings", 40],
        ["normal-and-fat-tails", "The Normal Curve and Fat Tails", "The default model and where markets break it", 40],
        ["averages-settle", "Why Averages Settle", "The law of large numbers and the central limit theorem", 35]
      ] },
    { slug: "linear-algebra", program: "math", stage: 1, n: 3, title: "Vectors and Matrices", hours: 12, level: "Beginner",
      desc: "Portfolios as vectors, markets as matrices: the language of many assets at once.",
      prereq: ["calculus"],
      lessons: [
        ["vectors-as-portfolios", "Vectors as Portfolios", "Weights, returns and adding positions", 30],
        ["matrix-products", "Matrix Products", "Many portfolios, many scenarios, one multiplication", 35],
        ["covariance-matrix", "The Covariance Matrix", "Portfolio risk in a single line", 40],
        ["eigen", "Eigenvectors and Eigenvalues", "The directions in which risk lives", 45],
        ["pca", "Principal Components", "A whole market described by a few factors", 45]
      ], project: "hidden-factors" },
    { slug: "statistics", program: "math", stage: 2, n: 4, title: "Statistics and Regression", hours: 12, level: "Intermediate",
      desc: "Estimating from noisy data, testing ideas without fooling yourself and explaining one series with others.",
      prereq: ["probability"],
      lessons: [
        ["estimates-and-errors", "Estimates and Their Errors", "How sure can you be about a mean return?", 35],
        ["testing-ideas", "Testing an Idea", "Hypothesis tests and the trap of testing too many", 40],
        ["linear-regression", "Linear Regression", "Beta, alpha and the line through the cloud", 40],
        ["regression-pitfalls", "When Regression Misleads", "Outliers, overlap and overfitting", 35],
        ["bootstrap", "The Bootstrap", "Resampling when formulas run out", 30]
      ] },
    { slug: "optimization", program: "math", stage: 3, n: 5, title: "Optimization", hours: 12, level: "Intermediate",
      desc: "Choosing the best decision under constraints: from a single variable to a full portfolio with limits.",
      prereq: ["linear-algebra", "statistics"],
      lessons: [
        ["objectives-and-constraints", "Objectives and Constraints", "Writing a decision as a problem a computer can solve", 30],
        ["gradient-descent", "Gradient Descent", "Walking downhill one step at a time", 35],
        ["convexity", "Convexity", "When the best local answer is the best answer", 35],
        ["lagrange", "Lagrange Multipliers", "Optimising with a budget", 40],
        ["quadratic-programs", "Quadratic Programs", "Portfolio construction as a solvable problem", 40]
      ] },
    { slug: "stochastic-calculus", program: "math", stage: 4, n: 6, title: "Random Processes and Itô", hours: 16, soon: true,
      desc: "Random walks, Brownian motion and the calculus of noise behind continuous-time pricing.", prereq: ["probability", "calculus"], lessons: [] },
    { slug: "monte-carlo", program: "math", stage: 4, n: 7, title: "Monte Carlo Simulation", hours: 10, soon: true,
      desc: "Answering hard questions by simulating them many times, with error bars.", prereq: ["probability"], lessons: [] }
  ],

  /* suggested order: start where the money is, then pick up the tools */
  order: [
    "instrument-map", "python-foundations", "calculus",
    "exchanges", "arrays-and-tables", "probability", "linear-algebra",
    "statistics", "clean-data", "arbitrage", "time-series",
    "backtesting", "market-making", "optimization", "portfolio-risk", "options-volatility",
    "competition-engineering", "ml-markets", "monte-carlo", "stochastic-calculus", "systematic-desks", "rates-credit"
  ],

  pipeline: [
    { name: "Collect", note: "Get clean data in" },
    { name: "Predict", note: "Turn data into a signal" },
    { name: "Allocate", note: "Size and combine positions" },
    { name: "Execute", note: "Trade without giving the edge away" },
    { name: "Control", note: "Watch risk and P&L every day" }
  ],

  projects: [
    { slug: "clean-prices", stage: 0, module: "clean-data", title: "From Raw Prices to a Clean Dataset", level: "Beginner", hours: 6,
      desc: "Download a year of daily prices, find every gap, bad tick and split, fix what can be fixed and save a dataset with a short quality note." },
    { slug: "book-replay", stage: 0, module: "exchanges", title: "Replaying an Order Book", level: "Intermediate", hours: 6,
      desc: "Load the order book files of an archived Prosperity round and compute mid price, spread, microprice and imbalance tick by tick." },
    { slug: "hidden-factors", stage: 1, module: "linear-algebra", title: "Hidden Factors with PCA", level: "Intermediate", hours: 7,
      desc: "Decompose the daily returns of a group of stocks, name the first factors and check how stable they are from year to year." },
    { slug: "pairs-signal", stage: 1, module: "time-series", title: "A Pairs Signal", level: "Intermediate", hours: 8,
      desc: "Pick two related assets, test whether their spread mean-reverts and turn the result into entry and exit rules." },
    { slug: "growth-and-sizing", stage: 2, module: "calculus", title: "Growth, Leverage and Bet Size", level: "Beginner", hours: 5,
      desc: "Use derivatives to find the bet size that maximises long-run growth for a repeated trade, then see what happens when you bet more." },
    { slug: "mm-bot", stage: 3, module: "market-making", title: "A First Market-Making Bot", level: "Intermediate", hours: 10,
      desc: "Write a quoting bot for an archived Prosperity product, add inventory skew and limits, and explain where its P&L comes from." },
    { slug: "risk-report", stage: 4, module: "portfolio-risk", title: "A Daily Risk Report", level: "Intermediate", hours: 6,
      desc: "Produce a one-page report for a small portfolio: exposures, volatility, VaR, expected shortfall and the worst historical days." },
    { slug: "hedge-sim", stage: 4, module: "options-volatility", title: "Hedging an Option by Hand", level: "Advanced", hours: 10,
      desc: "Sell an option, hedge it in discrete steps and break the P&L into what volatility, rebalancing and costs each contributed." }
  ]
};
