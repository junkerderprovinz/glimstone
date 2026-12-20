plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.plugin.compose")
    id("maven-publish")
}

// JitPack hands in its own coordinates and the release tag. A build included from a checkout keeps these.
group = System.getenv("GROUP") ?: "io.github.junkerderprovinz"
version = System.getenv("VERSION") ?: "dev"

android {
    namespace = "io.github.junkerderprovinz.glimstone"
    compileSdk {
        version = release(37) { minorApiLevel = 2 }
    }

    defaultConfig {
        minSdk = 24
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    testOptions {
        unitTests.isIncludeAndroidResources = true
    }

    publishing {
        singleVariant("release") {
            withSourcesJar()
        }
    }
}

publishing {
    publications {
        register<MavenPublication>("release") {
            artifactId = "glimstone"
            afterEvaluate { from(components["release"]) }
        }
    }
}

dependencies {
    val bom = platform("androidx.compose:compose-bom:2026.12.00")
    api(bom)
    api("androidx.compose.ui:ui")
    api("androidx.compose.foundation:foundation")
    api("androidx.compose.material3:material3")
    // Draws the storage marks, whose gradients, masks and styles a Compose vector cannot carry.
    implementation("com.caverock:androidsvg-aar:1.4")

    testImplementation(bom)
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
