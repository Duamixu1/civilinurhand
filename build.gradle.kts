// 在仓库根目录执行 ./gradlew assembleRelease / assembleDebug，转到 多神联机/河湾磨坊 的 :app
val hewan = gradle.includedBuild("Hewan")
for (t in listOf("assembleRelease", "assembleDebug", "assemble", "build", "clean")) {
    tasks.register(t) {
        group = "build"
        dependsOn(hewan.task(":app:$t"))
    }
}
// 构建平台会带上 -x lintVitalRelease，根目录得有这个名字的任务，否则报找不到任务
tasks.register("lintVitalRelease")
