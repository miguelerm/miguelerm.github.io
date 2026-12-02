var gulp = require('gulp');
var uglify = require('gulp-uglify');
var rename = require('gulp-rename');
var sass = require('gulp-sass')(require('sass'));

var pkg = require('./package.json');

gulp.task('clean-css', function () {
    return import('del').then(function (del) {
        return del.deleteAsync([
            './css/main.css',
            './css/main.min.css'
        ]);
    });
});

gulp.task('clean-js', function () {
    return import('del').then(function (del) {
        return del.deleteAsync('./js/' + pkg.name + '.min.js');
    });
});

gulp.task('uglify', gulp.series('clean-js', function () {
    return gulp.src('./js/' + pkg.name + '.js')
        .pipe(uglify())
        .pipe(rename({ suffix: '.min' }))
        .pipe(gulp.dest('./js'));
}));

gulp.task('sass', gulp.series('clean-css', function () {
    return gulp.src('./_sass/main.scss')
        .pipe(sass().on('error', sass.logError))
        .pipe(gulp.dest('./css'));
}));

gulp.task('mincss', gulp.series('sass', function () {
    return Promise.all([import('gulp-postcss'), import('cssnano')]).then(function (modules) {
        return gulp.src('./css/main.css')
            .pipe(modules[0].default([modules[1].default()]))
            .pipe(rename({ suffix: '.min' }))
            .pipe(gulp.dest('./css'));
    });
}));

gulp.task('default', gulp.parallel('uglify', 'mincss'));

gulp.task('watch', gulp.series('default', function () {
    gulp.watch('./_sass/*.scss', gulp.series('mincss'));
    gulp.watch(['./js/*.js', '!./js/*.min.js'], gulp.series('uglify'));
}));
