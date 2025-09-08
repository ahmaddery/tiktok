const TikTokBot = require('./TikTokBot.js');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer);
        });
    });
}

async function main() {
    console.log('🤖 TikTok Bot');
    console.log('=============');
    
    const bot = new TikTokBot();
    
    try {
        // Initialize bot
        await bot.init();
        
        // Check login status
        const isLoggedIn = await bot.checkLoginStatus();
        
        if (!isLoggedIn) {
            console.log('\n� AUTO VIEW MODE AKTIF');
            console.log('========================================');
            console.log('Bot mendeteksi Anda belum login ke TikTok.');
            console.log('Mode: MENAMBAH VIEWS SAJA (tanpa like/comment)');
            console.log('✅ Mode ini tidak memerlukan login!');
            console.log('');
            
            const wantLogin = await askQuestion('Apakah Anda tetap ingin login untuk fitur like? (ya/tidak): ');
            
            if (wantLogin.toLowerCase() === 'ya' || wantLogin.toLowerCase() === 'yes') {
                const loginSuccess = await bot.promptLogin();
                if (!loginSuccess) {
                    console.log('⚠️ Login gagal atau timeout. Melanjutkan dengan auto view mode.');
                }
            } else {
                console.log('📖 Melanjutkan dengan AUTO VIEW MODE');
            }
        } else {
            console.log('✅ Anda sudah login. Bot bisa like video dan auto view!');
        }
        
        // Get target username
        const username = await askQuestion('\nMasukkan username target (tanpa @): ');
        
        // Go to user profile
        const success = await bot.goToUserProfile(username);
        if (!success) {
            console.log('❌ Gagal membuka profil user');
            return;
        }
        
        // Get user videos
        const videos = await bot.getVideos();
        if (videos.length === 0) {
            console.log('❌ Tidak ada video ditemukan');
            return;
        }
        
        // If not logged in, go directly to auto view mode
        if (!isLoggedIn) {
            console.log('\n👀 AUTO VIEW MODE');
            console.log('========================================');
            await handleAutoViewModeSimple(bot, videos);
            return;
        }
        
        // Show video list for logged in users
        console.log('\n📹 Konten yang tersedia:');
        console.log('========================================');
        videos.forEach((video, index) => {
            console.log(`${index + 1}. ${video.contentType} [${video.videoId}] ${video.description}`);
            console.log(`   👁️  ${video.views}`);
            console.log('----------------------------------------');
        });
        console.log(`${videos.length + 1}. 🎬 Semua konten (${videos.length} item)`);
        console.log(`${videos.length + 2}. 👀 AUTO VIEW MODE`);
        console.log('========================================');
        
        // Get video selection
        const choice = await askQuestion('\nPilih opsi (nomor, "all", "view", atau "preview [nomor]"): ');
        
        // Handle preview command
        if (choice.toLowerCase().startsWith('preview ')) {
            const previewIndex = parseInt(choice.split(' ')[1]) - 1;
            if (previewIndex >= 0 && previewIndex < videos.length) {
                await bot.previewVideo(videos[previewIndex]);
                return;
            } else {
                console.log('❌ Nomor video tidak valid untuk preview');
                return;
            }
        }
        
        // Handle auto view mode
        if (choice.toLowerCase() === 'view' || choice == videos.length + 2) {
            await handleAutoViewMode(bot, videos);
            return;
        }
        
        let selectedVideos;
        if (choice.toLowerCase() === 'all' || choice == videos.length + 1) {
            // Konfirmasi sebelum memproses semua video
            const confirm = await askQuestion(`⚠️ Anda akan memproses ${videos.length} video. Lanjutkan? (ya/tidak): `);
            if (confirm.toLowerCase() !== 'ya' && confirm.toLowerCase() !== 'yes') {
                console.log('❌ Dibatalkan oleh user');
                return;
            }
            selectedVideos = videos;
        } else {
            selectedVideos = await bot.selectVideo(videos, choice);
        }
        
        if (selectedVideos.length === 0) {
            console.log('❌ Pilihan tidak valid');
            return;
        }
        
        console.log(`\n🚀 Memproses ${selectedVideos.length} video...`);
        
        // Process selected videos
        for (const video of selectedVideos) {
            await bot.processVideo(video);
        }
        
        console.log('\n✅ Selesai memproses semua video!');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await bot.close();
        rl.close();
    }
}

async function handleAutoViewModeSimple(bot, videos) {
    console.log('Mode: MENAMBAH VIEWS TANPA LOGIN');
    console.log('=================================');
    console.log('📹 Video yang tersedia:');
    videos.forEach((video, index) => {
        console.log(`${index + 1}. ${video.contentType} ${video.description.substring(0, 50)}...`);
        console.log(`   👁️ Views saat ini: ${video.views}`);
    });
    console.log('');
    
    console.log('Pilihan:');
    console.log('1. Pilih 1 video spesifik');
    console.log('2. Semua video (bulk mode)');
    
    const choice = await askQuestion('Pilih mode (1/2): ');
    
    if (choice === '1') {
        // Single video mode
        const videoChoice = await askQuestion(`Pilih nomor video (1-${videos.length}): `);
        const videoIndex = parseInt(videoChoice) - 1;
        
        if (videoIndex >= 0 && videoIndex < videos.length) {
            const selectedVideo = videos[videoIndex];
            console.log(`
📹 Video terpilih: ${selectedVideo.description.substring(0, 40)}...`);
            console.log(`👁️ Views saat ini: ${selectedVideo.views}`);
            
            const targetViews = await askQuestion('Berapa views yang ingin ditambahkan? ');
            const viewCount = parseInt(targetViews);
            
            if (viewCount > 0) {
                console.log(`\n🎯 RINGKASAN:`);
                console.log(`📹 Video: ${selectedVideo.description.substring(0, 30)}...`);
                console.log(`👁️ Akan menambah: ${viewCount} views`);
                console.log(`⏱️ Estimasi waktu: ${Math.round(viewCount * 0.02)} menit (BRUTAL MODE)`);
                console.log(`⚠️ UNLIMITED MODE: No maximum limit!`);
                
                const confirm = await askQuestion('Lanjutkan proses auto view? (ya/tidak): ');
                
                if (confirm.toLowerCase() === 'ya' || confirm.toLowerCase() === 'yes') {
                    console.log('\n🚀 MEMULAI AUTO VIEW...');
                    await bot.autoViewVideo(selectedVideo.url, viewCount);
                } else {
                    console.log('❌ Auto view dibatalkan');
                }
            } else {
                console.log('❌ Jumlah views tidak valid (harus lebih dari 0)');
            }
        } else {
            console.log('❌ Pilihan video tidak valid');
        }
        
    } else if (choice === '2') {
        // Bulk mode
        const viewsPerVideo = await askQuestion('Berapa views per video? ');
        const viewCount = parseInt(viewsPerVideo);
        
        if (viewCount > 0) {
            const totalViews = videos.length * viewCount;
            const estimatedTime = Math.round(totalViews * 0.02);
            
            console.log(`\n🎯 RINGKASAN BULK MODE:`);
            console.log(`📹 Jumlah video: ${videos.length}`);
            console.log(`👁️ Views per video: ${viewCount}`);
            console.log(`🎯 Total views: ${totalViews}`);
            console.log(`⏱️ Estimasi waktu: ${estimatedTime} menit (BRUTAL MODE)`);
            console.log(`⚠️ UNLIMITED MODE: No maximum limit per video!`);
            
            const confirm = await askQuestion('Lanjutkan bulk auto view? (ya/tidak): ');
            
            if (confirm.toLowerCase() === 'ya' || confirm.toLowerCase() === 'yes') {
                console.log('\n🚀 MEMULAI BULK AUTO VIEW...');
                await bot.bulkViewVideos(videos, viewCount);
            } else {
                console.log('❌ Bulk auto view dibatalkan');
            }
        } else {
            console.log('❌ Jumlah views tidak valid (harus lebih dari 0)');
        }
        
    } else {
        console.log('❌ Pilihan tidak valid');
    }
}

async function handleAutoViewMode(bot, videos) {
    console.log('👀 AUTO VIEW MODE');
    console.log('==================');
    console.log('Mode ini akan menambah views tanpa perlu login.');
    console.log('Bot akan membuka dan menonton video berulang kali.');
    console.log('');
    
    console.log('Pilih mode:');
    console.log('1. Single video - pilih 1 video dan tentukan jumlah views');
    console.log('2. Bulk videos - tambah views ke semua video');
    console.log('3. Kembali ke menu utama');
    
    const mode = await askQuestion('Pilih mode (1/2/3): ');
    
    if (mode === '1') {
        // Single video mode
        console.log('📹 Pilih video untuk auto view:');
        videos.forEach((video, index) => {
            console.log(`${index + 1}. ${video.description.substring(0, 40)}...`);
        });
        
        const videoChoice = await askQuestion('Pilih nomor video: ');
        const videoIndex = parseInt(videoChoice) - 1;
        
        if (videoIndex >= 0 && videoIndex < videos.length) {
            const targetViews = await askQuestion('Berapa views yang ingin ditambahkan? ');
            const viewCount = parseInt(targetViews);
            
            if (viewCount > 0) {
                console.log(`
🎯 Target: ${viewCount} views untuk video "${videos[videoIndex].description.substring(0, 30)}..."`);
                const confirm = await askQuestion('Lanjutkan? (ya/tidak): ');
                
                if (confirm.toLowerCase() === 'ya' || confirm.toLowerCase() === 'yes') {
                    await bot.autoViewVideo(videos[videoIndex].url, viewCount);
                } else {
                    console.log('❌ Auto view dibatalkan');
                }
            } else {
                console.log('❌ Jumlah views tidak valid');
            }
        } else {
            console.log('❌ Pilihan video tidak valid');
        }
        
    } else if (mode === '2') {
        // Bulk videos mode
        const viewsPerVideo = await askQuestion('Berapa views per video? ');
        const viewCount = parseInt(viewsPerVideo);
        
        if (viewCount > 0) {
            const totalViews = videos.length * viewCount;
            console.log(`
🎯 Target: ${viewCount} views × ${videos.length} videos = ${totalViews} total views`);
            const confirm = await askQuestion('Lanjutkan? (ya/tidak): ');
            
            if (confirm.toLowerCase() === 'ya' || confirm.toLowerCase() === 'yes') {
                await bot.bulkViewVideos(videos, viewCount);
            } else {
                console.log('❌ Bulk view dibatalkan');
            }
        } else {
            console.log('❌ Jumlah views tidak valid');
        }
        
    } else if (mode === '3') {
        console.log('🔙 Kembali ke menu utama...');
        return;
    } else {
        console.log('❌ Pilihan tidak valid');
    }
}

// Handle process termination
process.on('SIGINT', async () => {
    console.log('\n🛑 Bot dihentikan');
    process.exit(0);
});

// Start the bot
main().catch(console.error);
