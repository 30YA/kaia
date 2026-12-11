# Phase 10 production performance

Chrome 158.0.8127.108 and Playwright Core 1.63 on local production builds. Each dark-theme route uses the median of three fresh browser contexts, a 390 × 844 viewport at DPR 2, 4× CPU slowdown, 100 ms added latency and 200,000 B/s download. Cart and checkout start with one synthetic line. Account uses the existing demo account and its sample order. Result metrics are sampled at network idle.

| Route | LCP ms | CLS | FCP ms | Observed blocking ms | JS KiB | Image KiB | Total KiB | Requests |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 1040 → 1024 | 0.015 → 0.015 | 876 → 864 | 69 → 57 | 167.0 → 167.1 | 121.8 → 121.8 | 422.5 → 422.6 | 28 → 28 |
| `/products` | 860 → 864 | 0.002 → 0.002 | 860 → 848 | 70 → 61 | 178.3 → 178.4 | 104.0 → 104.0 | 427.1 → 427.2 | 31 → 31 |
| `/products/moonrise` | 824 → 840 | 0.002 → 0.002 | 824 → 840 | 58 → 66 | 176.2 → 176.3 | 37.4 → 37.4 | 347.8 → 347.9 | 26 → 26 |
| `/cart` | 2052 → 2068 | 0.020 → 0.020 | 836 → 844 | 58 → 56 | 214.1 → 214.2 | 42.4 → 42.4 | 395.4 → 395.5 | 35 → 35 |
| `/checkout` | 2084 → 2096 | 0.000 → 0.000 | 848 → 840 | 55 → 56 | 206.8 → 206.9 | 0.0 → 0.0 | 335.4 → 335.5 | 27 → 27 |
| `/auth` | 1756 → 1756 | 0.000 → 0.000 | 844 → 848 | 54 → 54 | 181.3 → 181.4 | 16.0 → 16.0 | 322.9 → 323.0 | 23 → 23 |
| `/account` | 2452 → 2456 | 0.037 → 0.037 | 836 → 852 | 55 → 56 | 208.3 → 193.7 | 55.2 → 55.2 | 395.3 → 375.0 | 43 → 37 |
| `/collections/nature` | 1132 → 1140 | 0.030 → 0.030 | 848 → 860 | 62 → 59 | 166.8 → 166.9 | 94.8 → 94.8 | 419.2 → 419.3 | 24 → 24 |
| `/journal/minimal-style-guide` | 876 → 848 | 0.004 → 0.004 | 876 → 848 | 77 → 58 | 168.5 → 168.6 | 0.0 → 0.0 | 313.5 → 313.6 | 20 → 20 |
| `/support` | 840 → 836 | 0.031 → 0.031 | 840 → 836 | 55 → 54 | 165.8 → 165.9 | 0.0 → 0.0 | 301.6 → 301.8 | 25 → 25 |

Numbers are before → after. All after medians met the local LCP target of 2.5 seconds and CLS target of 0.1. Account prefetch changes removed six requests and about 20.3 KiB transferred on the measured entry. Cart request count was unchanged in this viewport. Shared JS grew by about 0.1 KiB on most routes. The generated static directory was 1,512 KiB allocated in both builds.

Script and image columns count Resource Timing transfers with script and image initiators. Preloads, CSS background images and cache hits can fall outside these categories. Total transfer includes the navigation and all observed resources. Observed blocking sums the portion of long tasks over 50 ms through the sampling window. Lighthouse score, Lighthouse TBT, Speed Index and real-user INP were not measured. These lab results leave real-device performance and Core Web Vitals unverified.

- [Baseline raw runs and screenshots](../artifacts/visual-qa/phase-10/before/)
- [Final raw runs and screenshots](../artifacts/visual-qa/phase-10/after/)
