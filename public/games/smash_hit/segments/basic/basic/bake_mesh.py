#!/usr/bin/python3
"""
Tool for baking a Smash Hit mesh to GLB format.
Full version including all classes and helpers.
"""

import struct
import zlib
import sys
import xml.etree.ElementTree as et
import random
import math
import json
import os

# Version of mesh baker; this is not used anywhere.
VERSION = (0, 15, 0)

# The number of rows and columns in the tiles.mtx.png file. Change this if you
# have overloaded the file with more tiles; note that you will also need to
# rebake other segments with the same row/column setting.
TILE_ROWS = 8
TILE_COLS = 8

# The amount of a tile that should be clipped off the edges. This mostly done to
# hide hard edges between tile textures.
TILE_BITE_ROW = 0.03125
TILE_BITE_COL = 0.03125

# Disable or enable baking unseen and back faces. Note that unseen faces does
# includes back faces, so both must be enabled for those.
BAKE_UNSEEN_FACES = False

# Enable ambient occlusion using delta boxes
ABMIENT_OCCLUSION_ENABLED = True

# Half of the size of the delta box when using the delta-box AO method
ABMIENT_OCCLUSION_DELTA_BOX_SIZE = 0.5

# Enable lighting
LIGHTING_ENABLED = False

################################################################################
### END OF CONFIGURATION #######################################################
################################################################################

def removeEverythingEqualTo(array, value):
    """
    Remove everything in an array equal to a value
    """
    
    while (True):
        try:
            array.remove(value)
        except ValueError:
            return array

class Vector3:
    """
    (Hopefully) simple implementation of a Vector3
    """
    
    def __init__(self, x = 0.0, y = 0.0, z = 0.0, a = 1.0):
        self.x = x
        self.y = y
        self.z = z
        self.a = a
    
    @classmethod
    def fromString(self, string, many = False):
        """
        Convert a vector or list of vectors from a string to a vector object
        """
        
        cmpnames = ['x', 'y', 'z', 'a']
        
        array = removeEverythingEqualTo(string.split(" "), "")
        array = [float(array[i]) for i in range(len(array))]
        
        # Handle overloaded string array
        if (many and len(array) >= 6 and (len(array) % 3) == 0):
            vectors = []
            
            for i in range(len(array) // 3):
                vectors.append(Vector3(array[i * 3 + 0], array[i * 3 + 1], array[i * 3 + 2]))
            
            return vectors
        
        vec = Vector3()
        
        for i in range(min(len(array), 4)):
            setattr(vec, cmpnames[i], array[i])
        
        return vec
    
    @classmethod
    def random(self):
        return Vector3(random.random(), random.random(), random.random())
    
    def __neg__(self):
        return Vector3(-self.x, -self.y, -self.z)
    
    def __add__(self, other):
        return Vector3(self.x + other.x, self.y + other.y, self.z + other.z)
    
    def __sub__(self, other):
        return Vector3(self.x - other.x, self.y - other.y, self.z - other.z)
    
    def __mul__(self, other):
        if (type(other) == Vector3):
            return (self.x * other.x) + (self.y * other.y) + (self.z * other.z)
        else:
            return Vector3(other * self.x, other * self.y, other * self.z)
    
    def __truediv__(self, other):
        return Vector3(self.x / other.x, self.y / other.y, self.z / other.z)
    
    def __format__(self, _unused):
        return f"{self.x} {self.y} {self.z}"
    
    def __eq__(self, other):
        if (type(self) != type(other)): return False
        v = self - other
        d = 0.001
        return (-d <= v.x <= d) and (-d <= v.y <= d) and (-d <= v.z <= d)
    
    def lengthSquared(self):
        return self.x * self.x + self.y * self.y + self.z * self.z
    
    def length(self):
        return math.sqrt(self.lengthSquared())
    
    def normalise(self):
        length = self.length()
        length = (1 / length) if not length <= 0.0 else 0.0
        return Vector3(self.x * length, self.y * length, self.z * length)
    
    def cross(self, other):
        x = self.y * other.z - self.z * other.y
        y = self.z * other.x - self.x * other.z
        z = self.x * other.y - self.y * other.x
        return Vector3(x, y, z)
    
    def compose(self, other):
        return Vector3(self.x * other.x, self.y * other.y, self.z * other.z)

    def anticompose(self, other):
        return Vector3(self.x / other.x, self.y / other.y, self.z / other.z)
    
    def copy(self):
        return Vector3(self.x, self.y, self.z, self.a)
    
    def diff(self, other):
        return (self.x == other.x, self.y == other.y, self.z == other.z)
    
    def withLight(self, light):
        """
        Return a copy of self with a component set
        """
        v = self.copy()
        v.a = light
        return v
    
    def asTuple(self):
        return (self.x, self.y, self.z)
    
    def partialOpposite(self, ax, ay, az):
        """
        Negate part of the vector (only some compnents, those for which aC is True)
        """
        return Vector3(self.x if not ax else -self.x, self.y if not ay else -self.y, self.z if not az else -self.z)

class BakeProgressInfo():
    """
    Allows apps to implement progress indication
    """
    
    def __init__(self, callback):
        self.callback = callback
    
    def update(self, value):
        self.callback(value)

def parseIntTriplet(string):
    """
    Parse either a single int or three ints in a string to a tuple of three ints
    """
    
    array = removeEverythingEqualTo(string.split(" "), "")
    array = [int(array[i]) for i in range(len(array))]
    
    if (len(array) < 3):
        c = len(array) - 1
        
        for _ in range(c, 3):
            array.append(array[c])
    
    return (array[0], array[1], array[2])

def parseFloatTriplet(string):
    """
    Parse either a single float or three float in a string to a tuple of three floats
    """
    
    array = removeEverythingEqualTo(string.split(" "), "")
    array = [float(array[i]) for i in range(len(array))]
    
    if (len(array) < 3):
        c = len(array) - 1
        
        for _ in range(c, 3):
            array.append(array[c])
    
    return (array[0], array[1], array[2])

class SegmentInfo:
    """
    Info about the segment and its global information.
    """
    
    def __init__(self, attribs, templates = None, boxes = None):
        self.template = attribs.get("template", None)
        
        self.front = float(getFromTemplate(attribs, templates, self.template, "lightFront", "1.0"))
        self.back = float(getFromTemplate(attribs, templates, self.template, "lightBack", "1.0"))
        self.left = float(getFromTemplate(attribs, templates, self.template, "lightLeft", "1.0"))
        self.right = float(getFromTemplate(attribs, templates, self.template, "lightRight", "1.0"))
        self.top = float(getFromTemplate(attribs, templates, self.template, "lightTop", "1.0"))
        self.bottom = float(getFromTemplate(attribs, templates, self.template, "lightBottom", "1.0"))
        
        # Ambient lighting (when enabled)
        self.ambient = Vector3.fromString(getFromTemplate(attribs, templates, self.template, "ambient", "0 0 0"))
        
        self.boxes = boxes
    
    def boxcast(self, pos, size):
        """
        Check for the largest collision (by volume) of a box in a scene in a
        tuple with (accum volume, number intersected)
        """
        
        total = 0.0
        intersected = 0
        
        for b in self.boxes:
            result = b.testAABB(pos, size)
            
            if (result):
                volume = (2.0 * result[1].x) * (2.0 * result[1].y) * (2.0 * result[1].z)
                
                intersected += 1
                total += volume
        
        return (total, intersected)

class Quad:
    """
    Representation of a quadrelaterial (a shape with four sides)
    """
    
    def __init__(self, p1, p2, p3, p4, colour, tile, tileRot, seg, normal):
        self.p1 = p1
        self.p2 = p2
        self.p3 = p3
        self.p4 = p4
        self.colour = colour
        self.tile = tile
        self.tileRot = tileRot
        self.seg = seg
        self.normal = normal
    
    def __format__(self, _unused):
        return f"{{ {self.p1} {self.p2} {self.p3} {self.p4} }}"
    
    def asData(self, offset = 0):
        """тут
        Convert the quad to a mesh with Correct CCW Winding Order for WebGL.
        """
        
        p1, p2, p3, p4, col, gc, normal = self.p1, self.p2, self.p3, self.p4, self.colour, self.seg, self.normal
        tex = getTextureCoords(TILE_ROWS, TILE_COLS, TILE_BITE_ROW, TILE_BITE_COL, self.tileRot, self.tile)
        
        vertexes = b''
        # Pack vertices
        vertexes += meshPointBytes(p1.x, p1.y, p1.z, tex[0][0], tex[0][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        vertexes += meshPointBytes(p2.x, p2.y, p2.z, tex[1][0], tex[1][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        vertexes += meshPointBytes(p3.x, p3.y, p3.z, tex[2][0], tex[2][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        vertexes += meshPointBytes(p4.x, p4.y, p4.z, tex[3][0], tex[3][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        
        # Default Triangle Indices (Two triangles making up the quad)
        # Tri 1: 0-1-2
        # Tri 2: 0-2-3
        index = [offset + 0, offset + 1, offset + 2, offset + 0, offset + 2, offset + 3]
        
        # --- FIX FOR WEBGL ORIENTATION ---
        # We need to ensure the triangle winding is Counter-Clockwise (CCW) 
        # when viewed from the side pointed to by the Normal.
        
        # Calculate vector from centroid to normal direction to determine flip
        # Simpler approach: Check dot product of Edge1 x Edge2 against Normal.
        
        edge1 = p2 - p1
        edge2 = p4 - p1
        cross_prod = edge1.cross(edge2)
        
        # If cross product points opposite to normal, swap winding order
        if (cross_prod * normal < 0):
            # Swap indices to reverse winding
            index[0], index[2] = index[2], index[0]
            index[3], index[5] = index[5], index[3]
            
        indexes = b''
        indexes += meshIndexBytes(index[0], index[1], index[2])
        indexes += meshIndexBytes(index[3], index[4], index[5])
        
        return (vertexes, indexes, 4, 6)
    def asData2(self, offset = 0):
        """
        Convert the quad to a mesh, but also computes the index offsets instead of
        just tris. Offset is the current count of verticies in the mesh file.
        
        Returns tuple of (vertex bytes, index bytes, number of vertexes, number of indicies)
        """
        
        p1, p2, p3, p4, col, gc, normal = self.p1, self.p2, self.p3, self.p4, self.colour, self.seg, self.normal
        tex = getTextureCoords(TILE_ROWS, TILE_COLS, TILE_BITE_ROW, TILE_BITE_COL, self.tileRot, self.tile)
        
        vertexes = b''
        vertexes += meshPointBytes(p1.x, p1.y, p1.z, tex[0][0], tex[0][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        vertexes += meshPointBytes(p2.x, p2.y, p2.z, tex[1][0], tex[1][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        vertexes += meshPointBytes(p3.x, p3.y, p3.z, tex[2][0], tex[2][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        vertexes += meshPointBytes(p4.x, p4.y, p4.z, tex[3][0], tex[3][1], col.x, col.y, col.z, col.a if hasattr(col, "a") else 1, gc, normal)
        
        index = [offset + 0, offset + 1, offset + 2, offset + 0, offset + 2, offset + 3]
        
        # Swap winding order in some situations so triangles don't get culled
        if ((p1.x == p3.x and p1.x > 0) or (p1.y == p3.y and p1.y <= 1)):
            index[0], index[2] = index[2], index[0]
            index[3], index[5] = index[5], index[3]
        
        indexes = b''
        indexes += meshIndexBytes(index[0], index[1], index[2])
        indexes += meshIndexBytes(index[3], index[4], index[5])
        
        return (vertexes, indexes, 4, 6)

class Box:
    """
    Very simple container for box data
    """
    
    def __init__(self, seg, pos, size, colour = [Vector3(1.0, 1.0, 1.0), Vector3(1.0, 1.0, 1.0), Vector3(1.0, 1.0, 1.0)], tile = (0, 0, 0), tileSize = (1.0, 1.0, 1.0), tileRot = (0, 0, 0), glow = 0.0):
        """
        seg: global segment context
        pos: position
        size: size of the box
        colour: list or tuple of the face colours of the box
        tile: list or tuple of tiles to use
        tileSize: size of the box tiles
        tileRot: rotation of the boxes
        glow: The power of the light (when using lighting extensions)
        """
        
        # Expand shorthands for vectors
        if (type(colour) == Vector3):
            colour = [colour]
        
        if (len(colour) == 1):
            colour = [colour[0], colour[0], colour[0]]
        
        # Set attributes
        self.segment_info = seg
        self.pos = pos
        self.size = size
        self.colour = colour
        self.tile = tile
        self.tileSize = tileSize
        self.tileRot = tileRot
        self.glow = glow
    
    def bakeGeometry2(self):
        """
        Convert the box to the split geometry. 
        Ensures normals point OUTWARD for correct WebGL rendering.
        """
        
        # Shorthands
        pos, tileSize, colour, tile, seg, tileRot = self.pos, self.tileSize, self.colour, self.tile, self.segment_info, self.tileRot
        
        # Get the eight points (vertices) of the cube relative to center (0,0,0)
        p1 = self.size.partialOpposite(False, False, False) # (+x, +y, +z)
        p2 = self.size.partialOpposite(False, False, True ) # (+x, +y, -z)
        p3 = self.size.partialOpposite(False, True , True ) # (+x, -y, +z)
        p4 = self.size.partialOpposite(False, True , False) # (+x, -y, -z)
        p5 = self.size.partialOpposite(True , False, False) # (-x, +y, +z)
        p6 = self.size.partialOpposite(True , False, True ) # (-x, +y, -z)
        p7 = self.size.partialOpposite(True , True , True ) # (-x, -y, +z)
        p8 = self.size.partialOpposite(True , True , False) # (-x, -y, -z)
        
        quads = []
        
        # RIGHT FACE (+X)
        if (BAKE_UNSEEN_FACES or pos.x < 0.0):
             quads += generateSubdividedFaceGeometry(
                p1, p3, 
                tileSize[2], tileSize[2],
                colour[0].withLight(seg.right),
                tile[0],
                (tileRot[0] + 1) % 4,
                seg,
                Vector3(1.0, 0.0, 0.0) # Normal Outward
            )
        
        # LEFT FACE (-X)
        if (BAKE_UNSEEN_FACES or pos.x > 0.0):
            quads += generateSubdividedFaceGeometry(
                p5, p7,
                tileSize[2], tileSize[2],
                colour[0].withLight(seg.left),
                tile[0],
                (tileRot[0] + 1) % 4,
                seg,
                Vector3(-1.0, 0.0, 0.0) # Normal Outward
            )
        
        # TOP FACE (+Y)
        if (BAKE_UNSEEN_FACES or pos.y < 1.0):
            quads += generateSubdividedFaceGeometry(
                p1, p6,
                tileSize[1], tileSize[1],
                colour[1].withLight(seg.top),
                tile[1],
                (tileRot[1] + 2) % 4,
                seg,
                Vector3(0.0, 1.0, 0.0) # Normal Up
            )
        
        # BOTTOM FACE (-Y)
        if (BAKE_UNSEEN_FACES or pos.y > 1.0):
            quads += generateSubdividedFaceGeometry(
                p4, p7,
                tileSize[1], tileSize[1],
                colour[1].withLight(seg.bottom),
                tile[1],
                (tileRot[1] + 2) % 4,
                seg,
                Vector3(0.0, -1.0, 0.0) # Normal Down
            )
        
        # FRONT FACE (+Z)
        quads += generateSubdividedFaceGeometry(
            p1, p8,
            tileSize[0], tileSize[0],
            colour[2].withLight(seg.front),
            tile[2],
            tileRot[2],
            seg, 
            Vector3(0.0, 0.0, 1.0) # Normal Forward (+Z)
        )
        
        # BACK FACE (-Z)
        if (BAKE_UNSEEN_FACES):
            quads += generateSubdividedFaceGeometry(
                p2, p7,
                tileSize[0], tileSize[0],
                colour[2].withLight(seg.back),
                tile[2],
                tileRot[2],
                seg,
                Vector3(0.0, 0.0, -1.0) # Normal Backward (-Z)
            )
        
        # Translation transform
        for q in quads:
            q.p1 += self.pos
            q.p2 += self.pos
            q.p3 += self.pos
            q.p4 += self.pos
        
        return quads

    def bakeGeometry(self):
        pos, tileSize, colour, tile, seg, tileRot = self.pos, self.tileSize, self.colour, self.tile, self.segment_info, self.tileRot
        
        # Get the eight points (vertices) of the cube relative to center (0,0,0)
        # Size is half-extent usually in SM, but let's assume size is full extent or half? 
        # In your code: p1 = self.size.partialOpposite(False, False, False) -> implies size is radius/half-size.
        
        p1 = self.size.partialOpposite(False, False, False) # (+x, +y, +z) -> Far corner
        p2 = self.size.partialOpposite(False, False, True ) # (+x, +y, -z)
        p3 = self.size.partialOpposite(False, True , True ) # (+x, -y, +z)
        p4 = self.size.partialOpposite(False, True , False) # (+x, -y, -z)
        p5 = self.size.partialOpposite(True , False, False) # (-x, +y, +z)
        p6 = self.size.partialOpposite(True , False, True ) # (-x, +y, -z)
        p7 = self.size.partialOpposite(True , True , True ) # (-x, -y, +z)
        p8 = self.size.partialOpposite(True , True , False) # (-x, -y, -z)
        
        quads = []
        
        # IMPORTANT: To make faces visible from outside, the vertex order must be Counter-Clockwise (CCW) 
        # when viewed from the direction of the Normal.
        
        # Right Face (Normal +X)
        # Viewed from +X looking towards origin. Vertices should go Bottom-Left -> Bottom-Right -> Top-Right -> Top-Left
        # Our coords: x=size.x. y goes -size.y to +size.y. z goes -size.z to +size.z.
        if (BAKE_UNSEEN_FACES or pos.x < 0.0): # If box is left of camera, we see its right face? No, if pos.x < 0, box is at negative X. Camera at 0 looks +Z. We see Left face (-X normal)? 
            # Let's stick to standard outward normals.
            # Right face is at +X local coord. Normal is (1,0,0).
            # Points: p1(+,+), p3(+,-), p7(-,-)... wait.
            # Let's simplify: Just ensure generateSubdividedFaceGeometry creates CCW triangles relative to normal.
            
            # For Right Face (+X):
            # Min Y, Min Z -> Max Y, Min Z -> Max Y, Max Z -> Min Y, Max Z ?
            # Let's use the existing logic but check normals.
            pass 

        # Instead of rewriting complex winding logic here, let's rely on `generateSubdividedFaceGeometry`
        # BUT we must ensure the Normal passed is CORRECT and POINTING OUTWARDS.
        
        # RIGHT FACE (+X)
        if (BAKE_UNSEEN_FACES or pos.x < 0.0): # Assuming camera is generally looking down Z, seeing walls perpendicular to X
             quads += generateSubdividedFaceGeometry(
                p1, p3, # These define the plane. 
                tileSize[2], tileSize[2],
                colour[0].withLight(seg.right),
                tile[0],
                (tileRot[0] + 1) % 4,
                seg,
                Vector3(1.0, 0.0, 0.0) # Normal Outward
            )
        
        # LEFT FACE (-X)
        if (BAKE_UNSEEN_FACES or pos.x > 0.0):
            quads += generateSubdividedFaceGeometry(
                p5, p7,
                tileSize[2], tileSize[2],
                colour[0].withLight(seg.left),
                tile[0],
                (tileRot[0] + 1) % 4,
                seg,
                Vector3(-1.0, 0.0, 0.0) # Normal Outward
            )
        
        # TOP FACE (+Y)
        if (BAKE_UNSEEN_FACES or pos.y < 1.0):
            quads += generateSubdividedFaceGeometry(
                p1, p6,
                tileSize[1], tileSize[1],
                colour[1].withLight(seg.top),
                tile[1],
                (tileRot[1] + 2) % 4,
                seg,
                Vector3(0.0, 1.0, 0.0) # Normal Up
            )
        
        # BOTTOM FACE (-Y)
        if (BAKE_UNSEEN_FACES or pos.y > 1.0):
            quads += generateSubdividedFaceGeometry(
                p4, p7,
                tileSize[1], tileSize[1],
                colour[1].withLight(seg.bottom),
                tile[1],
                (tileRot[1] + 2) % 4,
                seg,
                Vector3(0.0, -1.0, 0.0) # Normal Down
            )
        
        # FRONT FACE (+Z)
        # This is the wall facing the player entering the room. Normal should be +Z (towards player) or -Z?
        # If player moves +Z into room, he sees the back wall first? No, he enters through door.
        # Usually "Front" in SM means the wall behind you as you walk forward? Or the wall ahead?
        # Let's assume Front is +Z normal (facing backwards towards entrance) or -Z (facing forwards).
        # Standard OpenGL: Camera looks -Z. So objects in front have -Z coordinates relative to camera.
        # But our world is static.
        # Let's set Front Normal to (0,0,1) meaning it faces positive Z.
        quads += generateSubdividedFaceGeometry(
            p1, p8,
            tileSize[0], tileSize[0],
            colour[2].withLight(seg.front),
            tile[2],
            tileRot[2],
            seg, 
            Vector3(0.0, 0.0, 1.0) # Normal Forward (+Z)
        )
        
        # BACK FACE (-Z)
        if (BAKE_UNSEEN_FACES):
            quads += generateSubdividedFaceGeometry(
                p2, p7,
                tileSize[0], tileSize[0],
                colour[2].withLight(seg.back),
                tile[2],
                tileRot[2],
                seg,
                Vector3(0.0, 0.0, -1.0) # Normal Backward (-Z)
            )
        
        # Translation transform
        for q in quads:
            q.p1 += self.pos
            q.p2 += self.pos
            q.p3 += self.pos
            q.p4 += self.pos
        
        return quads

    def testAABB(self, other_pos, other_size):
        """
        Intersect self with another AABB and return origin and size of the
        formed aabb
        """
        
        def test_aabb_axis(a_min, a_max, b_min, b_max):
            """
            Test a single aabb axis returning the midpoint and half-difference of two values
            """
            
            if (a_min > a_max):
                a_min, a_max = a_max, a_min
            
            if (b_min > b_max):
                b_min, b_max = b_max, b_min
            
            if (a_max >= b_min and b_max >= a_min):
                return (0.5 * (b_max + a_min), 0.5 * (min(a_max, b_max) - max(a_min, b_min)))
            else:
                return None
        
        ########################################################################
        
        x = test_aabb_axis(self.pos.x - self.size.x, self.pos.x + self.size.x, other_pos.x - other_size.x, other_pos.x + other_size.x)
        y = test_aabb_axis(self.pos.y - self.size.y, self.pos.y + self.size.y, other_pos.y - other_size.y, other_pos.y + other_size.y)
        z = test_aabb_axis(self.pos.z - self.size.z, self.pos.z + self.size.z, other_pos.z - other_size.z, other_pos.z + other_size.z)
        
        if (x != None and y != None and z != None):
            #       Origin                     Size
            return (Vector3(x[0], y[0], z[0]), Vector3(x[1], y[1], z[1]))
        
        return None


def parseSegmentXML(data, templates = {}):
    """
    Parse a segment string for its boxes, and resolve any templates if they are
    given.
    """
    
    root = et.fromstring(data)
    boxes = []
    
    if (root.tag != "segment"):
        return None
    
    seg = SegmentInfo(root.attrib, templates, boxes)
    
    # Create a box for each box in the segment
    for e in root:
        if (e.tag == "box"):
            a = e.attrib
            t = a.get("template", None)
            
            if (getFromTemplate(a, templates, t, "visible", "1") != "0"):
                # Get properties
                
                # Position -- x y z
                pos = Vector3.fromString(getFromTemplate(a, templates, t, "pos", "0 0 0"))
                
                # Size -- x y z
                size = Vector3.fromString(getFromTemplate(a, templates, t, "size", "0.5 0.5 0.5"))
                
                # Colour -- r1 g1 b1   [r2 g2 b2   r3 g3 b3]
                colour = Vector3.fromString(getFromTemplate(a, templates, t, "color", "1 1 1"), True)
                
                # Tile -- tile1 [tile2 tile3]
                tile = parseIntTriplet(getFromTemplate(a, templates, t, "tile", "0"))
                
                # Tile size -- size1 [size2 size3]
                tileSize = parseFloatTriplet(getFromTemplate(a, templates, t, "tileSize", "1"))
                
                # Tile rotation -- rot1 [rot2 rot3]
                tileRot = parseIntTriplet(getFromTemplate(a, templates, t, "tileRot", "1"))
                
                # Lighting: Glow -- intensity
                glow = float(getFromTemplate(a, templates, t, "glow", "0"))
                
                boxes.append(Box(seg, pos, size, colour, tile, tileSize, tileRot, glow))
    
    return seg

def getFromTemplate(boxattr, template_list, template, attr, default):
    """
    Get an attribute from the template or object
    """
    
    res = boxattr.get(attr, template_list.get(template, {}).get(attr, default))
    
    return res

def parseTemplatesXml(path):
    """
    Load templates from a file
    """
    
    result = {}
    
    tree = et.parse(path)
    root = tree.getroot()
    
    assert("templates" == root.tag)
    
    # Loop over templates in XML file and load them
    for child in root:
        assert("template" == child.tag)
        
        name = child.attrib["name"]
        attribs = child[0].attrib
        
        result[name] = attribs
    
    return result


def generateSubdividedFaceGeometry(minest, maxest, s_size, t_size, colour, tile, tileRot, seg, normal):
    """
    Generates subdivided quadrelaterials for any given axis where the min/max
    are not the same. Minest/maxist are the min/max of the quad and ssize and 
    tsize are the size of the subdivisions. Colour and tile are the colour and
    tile. The normal is the normal of the surface.
    """
    
    minest = minest.copy()
    maxest = maxest.copy()
    
    # Init array for quads
    quads = []
    
    ax_e = "Axis was not property selected if this value is used." # e for Excluded axis
    ax_s = 's'
    ax_t = 't'
    
    # Find which axes should be used
    for a in ['x', 'y', 'z']:
        if (getattr(minest, a) == getattr(maxest, a)):
            ax_e = a
            axes = ['x', 'y', 'z']
            axes.remove(a)
            ax_s = axes[0]
            ax_t = axes[1]
            break
    else:
        print("Similar axis was not found!!")
        return None
    
    # Swap the axis's directions if not in the expected direction
    # After this, min.s <= max.s and min.t <= max.t so it is safe to just add or
    # subtract from s and t directly.
    if (getattr(minest, ax_s) > getattr(maxest, ax_s)):
        temp = getattr(maxest, ax_s)
        setattr(maxest, ax_s, getattr(minest, ax_s))
        setattr(minest, ax_s, temp)
    
    if (getattr(minest, ax_t) > getattr(maxest, ax_t)):
        temp = getattr(maxest, ax_t)
        setattr(maxest, ax_t, getattr(minest, ax_t))
        setattr(minest, ax_t, temp)
    
    # Create the unit vector for each axis
    s_unit = Vector3(0, 0, 0)
    setattr(s_unit, ax_s, 1.0)
    
    t_unit = Vector3(0, 0, 0)
    setattr(t_unit, ax_t, 1.0)
    
    # And the scaled vector too...
    s_scunit = s_unit * s_size
    t_scunit = t_unit * t_size
    
    # Get the constant component that the e axis should always use
    e_location = getattr(minest, ax_e)
    
    # Generate the major axis (s)
    s_current = getattr(minest, ax_s)
    s_max = getattr(maxest, ax_s)
    
    while (s_current < s_max):
        # Generate the minor axis (t)
        t_current = getattr(minest, ax_t)
        t_max = getattr(maxest, ax_t)
        
        while (t_current < t_max):
            # Set the actual unit to be used
            s_scunitpart = s_scunit.copy()
            t_scunitpart = t_scunit.copy()
            
            # Check that there is enough space, if not, truncate the tile (for s and t axis)
            # How this works:
            #   - check if the next tile location is greater than max
            #   - if so, then compute the length of the box and modulo it with its size (get remainder)
            #   - set that new value as the tile size
            if (s_current + s_size > s_max):
                setattr(s_scunitpart, ax_s, abs(getattr(maxest, ax_s) - getattr(minest, ax_s)) % s_size)
            
            if (t_current + t_size > t_max):
                setattr(t_scunitpart, ax_t, abs(getattr(maxest, ax_t) - getattr(minest, ax_t)) % t_size)
            
            # Create first point (hardest one!)
            p1 = Vector3(0, 0, 0)
            setattr(p1, ax_e, e_location)
            setattr(p1, ax_s, s_current)
            setattr(p1, ax_t, t_current)
            
            # Create other points based on first point (using transformed unit vectors)
            p2 = p1 + s_scunitpart
            p3 = p1 + s_scunitpart + t_scunitpart
            p4 = p1                + t_scunitpart
            
            # Finally make the quad
            quads.append(Quad(p1, p2, p3, p4, colour, tile, tileRot, seg, normal))
            
            # Add new size to total count (for this major axis)
            t_current += t_size
        
        # Count this row as being generated for major axis
        s_current += s_size
    
    return quads

def meshIndexBytes(i0, i1, i2):
    """
    Return the bytes for an index in the mesh
    """
    
    c = b''
    
    c += struct.pack('I', i0)
    c += struct.pack('I', i1)
    c += struct.pack('I', i2)
    
    return c

def rotateList(e, n):
    """
    Rotate n elements of a list e
    """
    
    n %= len(e)
    
    for i in range(n):
        e.append(e.pop(0))
    
    return e

def getTextureCoords(rows, cols, bite_row, bite_col, rot, tile):
    """
    Gets the texture coordinates given the tile number.
    
    The tile bite is a small region of the tile that is clipped off.
    
    Returns ((u1, v1), (u2, v2), (u3, v3), (u4, v4))
    """
    
    bite_row = (bite_row / rows)
    bite_col = (bite_col / cols)
    u = ((tile % rows) / rows) + bite_row
    v = ((tile // rows) / cols) + bite_col
    w = (1 / rows) - (2 * bite_row)
    h = (1 / cols) - (2 * bite_col)
    
    return rotateList([(u, v), (u, v + h), (u + w, v + h), (u + w, v)], rot)

def doAmbientOcclusion(x, y, z, a, gc, normal):
    """
    Compute the light at a vertex
    
    The following method is an idea that I had to get percise light information
    about a point very quickly when a scene has only AABBs. Basically, we pick
    a vertex then create a cube of a certian length, width and height around
    that vertex. We then find every intersection with that box and sum the
    volume of the union of those intersections. After this, we take the ratio
    between the volume of half the delta box and the accumulated volume. With
    this, we subtract half of the delta box volume from our accumulated volume,
    max it with 0, divide that by half of the delta box volume and finally cube
    root it which should give us an apprimation of the light that reaches this
    point without preforming many many raycasts.
    
    This has some issues: overlaping boxes can cause the algorithm to overshade
    some point dramatically.
    
    Updated for 0.13: Now it increments the position by normal * deltaboxsize so
    we are closer to just a raycast
    """
    
    # Find the size and half of the volume of the delta box
    delta_box_size = Vector3(ABMIENT_OCCLUSION_DELTA_BOX_SIZE, ABMIENT_OCCLUSION_DELTA_BOX_SIZE, ABMIENT_OCCLUSION_DELTA_BOX_SIZE)
    delta_box_volume = 8.0 * ((ABMIENT_OCCLUSION_DELTA_BOX_SIZE) ** 3)
    
    # Find the box with largest volume intresecting the box around this vertex
    accum, isect = gc.boxcast(Vector3(x, y, z) + normal * ABMIENT_OCCLUSION_DELTA_BOX_SIZE, delta_box_size)
    
    # Find the light based on the volume taken
    # This is min/max'd to not cause major issues if there is an overlaping box
    shade = min(max(accum, 0), delta_box_volume) / delta_box_volume
    
    return (a ** 2) * (1.0 - 0.47 * shade ** 0.3)

def doLighting(x, y, z, r, g, b, gc):
    """
    Does a rough approximation of illumination for the current point.
    This is very engineered and very approximate.
    """
    
    # Get amount of ambient light
    ambient_light = gc.ambient
    
    # Find the intensity of light
    findIntenstity = lambda size, dist : min(max(1 / (((max(dist, size + 0.0001) - size) ** 2)), 0), 1)
    
    # Set a proper vector for the current colour
    old_colour = Vector3(r, g, b)
    
    # Colour that will be added to old colour
    add_colour = Vector3(0.0, 0.0, 0.0)
    
    # Make a proper vector for the current point coordintes
    point = Vector3(x, y, z)
    
    for box in gc.boxes:
        # Break if box is not a light
        if (box.glow == 0.0): continue
        
        # Compute difference from point to box origin
        difference = (box.pos - point)
        distance = difference.length()
        
        # Find the nearest side coordinate index
        facing_side = (0 if ((abs(difference.x) > abs(difference.y)) and (abs(difference.x) > abs(difference.z))) else (1 if (abs(difference.y) > abs(difference.z)) else 2))
        
        # Set box colour
        box_colour = box.colour[facing_side]
        
        # Find the "radius" of the box used to make sure box size is less likely
        # to affect the amount of light cast
        radius = [box.size.x, box.size.y, box.size.z][facing_side]
        
        # Find the new colour of the point based on how much light was added to
        # the point and its intensity.
        add_colour += box_colour.compose(old_colour) * findIntenstity(radius, distance) * box.glow * 0.01
    
    # Get the final colour by adding to base box colour
    r, g, b = (old_colour.compose(ambient_light) + add_colour).asTuple()
    
    return (r, g, b)
def doVertexColour(x, y, z, r, g, b, a, gc, normal):
    """
    Do any final colour correction operations and per-vertex lighting.
    Returns: R, G, B, A (where A is the Light/AO factor)
    """
    
    # В оригинальном SM alpha часто используется для хранения интенсивности света
    current_light = a 
    
    if (ABMIENT_OCCLUSION_ENABLED):
        # AO возвращает коэффициент яркости (0..1)
        ao_factor = doAmbientOcclusion(x, y, z, current_light, gc, normal)
        current_light *= ao_factor
        
    if (LIGHTING_ENABLED):
        r, g, b = doLighting(x, y, z, r, g, b, gc)
        
    # Возвращаем базовый цвет и итоговый свет в альфе
    # Важно: Не умножаем RGB на свет здесь! Свет будет применяться в шейдере.
    return r, g, b, current_light

def meshPointBytes(x, y, z, u, v, r, g, b, a, gc, normal):
    """
    Return bytes for the point in the mesh formatted for GLB export.
    Layout: Pos(3f), Norm(3f), UV(2f), Col(4f) -> 12 floats = 48 bytes.
    """
    
    fr, fg, fb, fa = doVertexColour(x, y, z, r, g, b, a, gc, normal)

    # Clamp values
    cr = max(0.0, min(1.0, fr))
    cg = max(0.0, min(1.0, fg))
    cb = max(0.0, min(1.0, fb))
    ca = max(0.0, min(1.0, fa))
    
    # Prepare Normal
    if normal:
        n_norm = normal.normalise()
        nx, ny, nz = n_norm.x, n_norm.y, n_norm.z
    else:
        nx, ny, nz = 0.0, 1.0, 0.0
        
    data = b''
    
    # 1. Position
    data += struct.pack('<fff', -x, y, -z)
    
    # 2. Normal
    data += struct.pack('<fff', nx, ny, nz)
    
    # 3. Texture Coord
    data += struct.pack('<ff', u, v)
    
    # 4. Color (RGBA)
    # R,G,B = Base Color
    # A = Light Intensity / AO Factor
    data += struct.pack('<ffff', cr, cg, cb, ca)
    
    return data


def save_as_glb(filepath, vertices_data, indices_data, num_vertices, num_indices):
    """
    Saves raw vertex and index bytes into a valid .glb file.
    Strictly follows GLB 2.0 specification.
    """
    
    VERTEX_STRIDE = 48
    
    # 1. Calculate Min/Max for Positions (Required by spec for POSITION accessor)
    pos_min = [float('inf')] * 3
    pos_max = [float('-inf')] * 3
    
    if num_vertices > 0:
        for i in range(num_vertices):
            offset = i * VERTEX_STRIDE
            # Safety check against truncated data
            if offset + 12 > len(vertices_data): break
            
            x, y, z = struct.unpack_from('<fff', vertices_data, offset)
            pos_min[0] = min(pos_min[0], x); pos_max[0] = max(pos_max[0], x)
            pos_min[1] = min(pos_min[1], y); pos_max[1] = max(pos_max[1], y)
            pos_min[2] = min(pos_min[2], z); pos_max[2] = max(pos_max[2], z)
    else:
        # Empty mesh fallback
        pos_min = [0.0, 0.0, 0.0]
        pos_max = [0.0, 0.0, 0.0]

    # 2. Construct JSON Metadata
    buffer_view_vertex = {
        "buffer": 0,
        "byteOffset": 0,
        "byteLength": len(vertices_data),
        "target": 34962, # ARRAY_BUFFER
        "byteStride": VERTEX_STRIDE
    }
    
    buffer_view_index = {
        "buffer": 0,
        "byteOffset": len(vertices_data),
        "byteLength": len(indices_data),
        "target": 34963 # ELEMENT_ARRAY_BUFFER
    }
    
    accessor_position = {
        "bufferView": 0,
        "componentType": 5126, # FLOAT
        "count": num_vertices,
        "type": "VEC3",
        "min": pos_min,
        "max": pos_max,
        "byteOffset": 0
    }
    
    accessor_normal = {
        "bufferView": 0,
        "componentType": 5126, # FLOAT
        "count": num_vertices,
        "type": "VEC3",
        "byteOffset": 12
    }
    
    accessor_texcoord = {
        "bufferView": 0,
        "componentType": 5126, # FLOAT
        "count": num_vertices,
        "type": "VEC2",
        "byteOffset": 24
    }
    
    accessor_color = {
        "bufferView": 0,
        "componentType": 5126, # FLOAT
        "count": num_vertices,
        "type": "VEC4",
        "byteOffset": 32
    }
    
    accessor_indices = {
        "bufferView": 1,
        "componentType": 5125, # UNSIGNED_INT
        "count": num_indices,
        "type": "SCALAR"
    }

    gltf_json = {
        "asset": {"version": "2.0"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0}],
        "meshes": [{
            "primitives": [{
                "attributes": {
                    "POSITION": 0,
                    "NORMAL": 1,
                    "TEXCOORD_0": 2,
                    "COLOR_0": 3
                },
                "indices": 4,
                "mode": 4 # TRIANGLES
            }]
        }],
        "accessors": [
            accessor_position,
            accessor_normal,
            accessor_texcoord,
            accessor_color,
            accessor_indices
        ],
        "bufferViews": [
            buffer_view_vertex,
            buffer_view_index
        ],
        "buffers": [{
            "byteLength": len(vertices_data) + len(indices_data)
        }]
    }
    
    json_str = json.dumps(gltf_json, separators=(',', ':'))
    json_bytes = json_str.encode('utf-8')
    
    # Pad JSON to multiple of 4 with SPACES (0x20)
    while len(json_bytes) % 4 != 0:
        json_bytes += b' '
        
    # Combine Binary Data
    bin_data = bytearray()
    bin_data.extend(vertices_data)
    bin_data.extend(indices_data)
    
    # Pad BIN chunk to multiple of 4 with ZEROS (0x00)
    while len(bin_data) % 4 != 0:
        bin_data.append(0)
        
    bin_data = bytes(bin_data)
    
    # 3. Write GLB File Structure
    
    # Header (12 bytes)
    magic = 0x46546C67 # 'glTF'
    version = 2
    total_length = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
    
    header = struct.pack('<III', magic, version, total_length)
    
    # Chunk 1: JSON (8 bytes header + data)
    chunk_type_json = 0x4E4F534A 
    chunk_header_json = struct.pack('<II', len(json_bytes), chunk_type_json)
    
    # Chunk 2: BIN (8 bytes header + data)
    # Type 'BIN ' is 0x204E4942 ('B'=0x42, 'I'=0x49, 'N'=0x4E, ' '=0x20)
    chunk_type_bin = 0x204E4942 
    chunk_header_bin = struct.pack('<II', len(bin_data), chunk_type_bin)
    
    with open(filepath, 'wb') as f:
        f.write(header)
        f.write(chunk_header_json)
        f.write(json_bytes)
        f.write(chunk_header_bin)
        f.write(bin_data)
        
    print(f"Successfully saved GLB to: {filepath}")
    print(f"- Vertices: {num_vertices}, Indices: {num_indices}")
    print(f"- JSON Size: {len(json_bytes)}, BIN Size: {len(bin_data)}")

def bake_segment_to_glb(xml_data, templates_path=None, output_path="output.glb"):
    print(f"Baking segment to GLB...")
    
    templates = {}
    if templates_path:
        try:
            templates = parseTemplatesXml(templates_path)
        except Exception as e:
            print(f"Warning: Could not load templates: {e}")
            
    seg_info = parseSegmentXML(xml_data, templates)
    
    if not seg_info:
        raise ValueError("Invalid segment XML structure.")
        
    all_quads = []
    
    for box in seg_info.boxes:
        quads = box.bakeGeometry()
        all_quads.extend(quads)
        
    print(f"Generated {len(all_quads)} quads.")
    
    vertex_buffer = bytearray()
    index_buffer = bytearray()
    
    vertex_count = 0
    index_count = 0 # Total number of index entries (triangles * 3)
    
    for q in all_quads:
        # Call asData which uses our new meshPointBytes internally
        r = q.asData(vertex_count)
        
        vertex_buffer += r[0]
        index_buffer += r[1]
        
        vertex_count += r[2] # Should be 4
        index_count += r[3]  # Should be 6
        
    print(f"Baked {vertex_count} vertices and {index_count} indices.")
    
    # Save
    save_as_glb(output_path, bytes(vertex_buffer), bytes(index_buffer), vertex_count, index_count)

def main(input_file, output_file, template_file = None):
    if not os.path.exists(input_file):
        print(f"Error: Input file '{input_file}' not found.")
        sys.exit(1)

    with open(input_file, "r") as f:
        data = f.read()
    
    if not output_file.endswith(".glb"):
        output_file += ".glb"
        
    try:
        bake_segment_to_glb(data, template_file, output_file)
    except Exception as e:
        import traceback
        traceback.print_exc()
        sys.exit(1)

if (__name__ == "__main__"):
    if len(sys.argv) < 3:
        print("Usage: python bake_mesh.py <input.xml> <output.glb> [templates.xml]")
        sys.exit(1)
        
    input_xml = sys.argv[1]
    output_glb = sys.argv[2]
    tmpl_xml = sys.argv[3] if (len(sys.argv) >= 4) else None
    
    main(input_xml, output_glb, tmpl_xml)
