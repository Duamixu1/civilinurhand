plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.compose.compiler)
}

android {
    namespace = "studio.duami.hewan"
    compileSdk = 35

    defaultConfig {
        applicationId = "studio.duami.hewan"
        val preview = providers.gradleProperty("morningPreview").isPresent
        val folk = providers.gradleProperty("folkPreview").isPresent
        if (folk) applicationIdSuffix = ".folk" else if (preview) applicationIdSuffix = ".morning"
        manifestPlaceholders["millLabel"] = if (folk) "四家生计" else if (preview) "差一文" else "镇魂——重生之我是神明带领全村致富"
        minSdk = 26
        targetSdk = 35
        versionCode = 36
        versionName = "2.7.0-preview.6"
        ndk { abiFilters.add("arm64-v8a") }
    }

    androidResources { noCompress += listOf("glb", "json", "ogg", "mp3", "wav") }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    kotlinOptions { jvmTarget = "11" }
    buildFeatures { compose = true }
    testOptions { unitTests.isReturnDefaultValues = true }
    lint { checkReleaseBuilds = false }
}


dependencies {
    implementation(platform(libs.spatial.bom))
    implementation(libs.spatial.core)
    implementation(libs.spatial.foundation)
    implementation(libs.spatial.tracking)
    implementation(libs.spatial.sense)
    implementation(libs.spatial.ui.foundation)
    implementation(libs.spatial.ui.platform)
    implementation(libs.spatial.ui.design)

    implementation(libs.androidx.core.ktx)
    implementation(libs.lifecycle.runtime.ktx)
    implementation(libs.lifecycle.runtime.compose)
    implementation(libs.activity.compose)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.ui.tooling)

    testImplementation(libs.junit)
    testImplementation(libs.org.json)
}

// Same exclusions as the official sample: PICO ships its own Compose UI artifacts.
configurations.all {
    resolutionStrategy {
        exclude("androidx.compose.ui", "ui")
        exclude("androidx.compose.ui", "ui-graphics")
        exclude("androidx.compose.ui", "ui-text")
        exclude("androidx.compose.foundation", "foundation")
    }
}
