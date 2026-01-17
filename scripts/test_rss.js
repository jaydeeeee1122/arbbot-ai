import 'dotenv/config';

console.log("Testing HUKD RSS Parsing...");

async function testParams() {
    // Attempting Merchant RSS
    const rssUrl = 'https://www.hotukdeals.com/rss/merchant/amazon';
    try {
        const rssResponse = await fetch(rssUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (!rssResponse.ok) {
            throw new Error(`HTTP error! status: ${rssResponse.status}`);
        }

        const rssText = await rssResponse.text();

        console.log("RSS Length:", rssText.length);
        console.log("Snippet:", rssText.substring(0, 500));

        const itemRegex = /<item>([\s\S]*?)<\/item>/g;
        let match;
        let count = 0;

        // Log the full XML of the first item found
        const firstMatch = itemRegex.exec(rssText);
        if (firstMatch) {
            console.log("\nFULL ITEM XML (first item):", firstMatch[0]);
            // Reset regex lastIndex to re-scan from the beginning for the while loop
            itemRegex.lastIndex = 0;
        }


        while ((match = itemRegex.exec(rssText)) !== null) {
            count++;
            if (count > 3) break;

            const itemContent = match[1];
            const titleMatch = /<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/.exec(itemContent);
            const linkMatch = /<link>(.*?)<\/link>/.exec(itemContent);
            const descMatch = /<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/.exec(itemContent);

            // Test Price Regex
            // HUKD formats: "Product Name - £12.34 - Merchant" or "Some Deal £10"
            const title = titleMatch ? titleMatch[1] : "No Title";
            const priceMatch = title.match(/[£$€](\d+(?:\.\d{1,2})?)/);

            // Test Image Regex
            // Standard RSS <media:content url="..." />
            // HUKD often uses <media:content>
            const mediaMatch = itemContent.match(/<media:content[^>]*url=["'](.*?)["']/);
            // Or in description
            const descImg = descMatch ? descMatch[1].match(/src=["'](.*?)["']/) : null;

            console.log(`\n--- Item ${count} ---`);
            console.log("Title:", title);
            console.log("Price Found:", priceMatch ? priceMatch[1] : "NONE");
            console.log("Media Image:", mediaMatch ? mediaMatch[1] : "NONE");
            console.log("Desc Image:", descImg ? descImg[1] : "NONE");
        }

    } catch (e) {
        console.error("Fetch Error:", e);
    }
}

testParams();
