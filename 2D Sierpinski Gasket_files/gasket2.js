"use strict";

var canvas;
var gl;

var points = [];

var NumTimesToSubdivide = 5;

window.onload = function init()
{
    canvas = document.getElementById( "gl-canvas" );

    gl = WebGLUtils.setupWebGL( canvas );
    if ( !gl ) { alert( "WebGL isn't available" ); }

    //
    //  Initialize our data for the Sierpinski Gasket
    //

    // First, initialize the corners of our gasket with four points.

    var vertices = [
        vec2( -1, 1 ),
        vec2(  1,  1 ),
        vec2(  1, -1 ),
        vec2( -1, -1)
    ];

    divideSquare( vertices[0], vertices[1], vertices[2], vertices[3],
                    NumTimesToSubdivide);

    //
    //  Configure WebGL
    //
    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 1.0, 1.0, 1.0, 1.0 );

    //  Load shaders and initialize attribute buffers

    var program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );

    // Load the data into the GPU

    var bufferId = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, bufferId );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(points), gl.STATIC_DRAW );

    // Associate out shader variables with our data buffer

    var vPosition = gl.getAttribLocation( program, "vPosition" );
    gl.vertexAttribPointer( vPosition, 2, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vPosition );

    render();
};

function triangles( a, b, c, d )
{
    points.push( a, b, c );
    points.push(a, c, d )
}

function divideSquare( a, b, c, d, count )
{

    // check for end of recursion

    if ( count === 0 ) {
        triangles( a, b, c, d);
    }
    else {

        //find new points
        //left to right, top to bottom
        var ab0 = mix(a, b, 0.333);
        var ab1 = mix(a, b, 0.666);
        var bc0 = mix(b, c, 0.333);
        var bc1 = mix(b, c, 0.666);
        var cd0 = mix(c, d, 0.333);
        var cd1 = mix(c, d, 0.666);
        var da0 = mix(d, a, 0.333);
        var da1 = mix(d, a, 0.666);

        //find interior points
        //left to right, top to bottom
        var ab0_cd1_0 = mix(ab0, cd1, 0.333);
        var ab0_cd1_1 = mix(ab0, cd1, 0.666);
        var ab1_cd0_0 = mix(ab1, cd0, 0.333);
        var ab1_cd0_1 = mix(ab1, cd0, 0.666);

        --count;

        // 8 new squares left to right, top to bottom (skip middle square)

        divideSquare( a, ab0, ab0_cd1_0, da1, count );
        divideSquare( ab0, ab1, ab1_cd0_0, ab0_cd1_0, count );
        divideSquare( ab1, b, bc0, ab1_cd0_0, count );
        divideSquare( da1, ab0_cd1_0, ab0_cd1_1, da0, count );

        divideSquare( ab1_cd0_0, bc0, bc1, ab1_cd0_1, count );
        divideSquare( da0, ab0_cd1_1, cd1, d, count );
        divideSquare( ab0_cd1_1, ab1_cd0_1, cd0, cd1, count );
        divideSquare( ab1_cd0_1, bc1, c, cd0, count );
    }
}

function render()
{
    gl.clear( gl.COLOR_BUFFER_BIT );
    gl.drawArrays( gl.TRIANGLES, 0, points.length );
}
