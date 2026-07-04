const Item = require("../models/Item");

class ItemController {
    getAll = async(req, res) => {
        const items = await Item.find();

        return res.status(200).json({
            message: "Get All Items Successfully",
            items
        })
    }

    getOne = async(req, res) => {
        const id = req.params.id;

        const item = await Item.findById(id);
        if(!item) {
            return res.status(404).json({
                message: "Not Found This Item"
            })
        }

        return res.status(200).json({
            message: "Get Item Successfully",
            item
        })
    }

    add = async(req, res) => {
        const {title, image} = req.body;

        const item = await Item.create({title, image});

        return res.status(201).json({
            message: "Add Item Successfully",
            item
        })
    }

    update = async(req, res) => {
        const id = req.params.id;

        const item = await Item.findById(id);
        if(!item) {
            return res.status(404).json({
                message: "Not Found This Item"
            })
        }

        const {title, image} = req.body;
        item.title = title || item.title;
        item.image = image || item.image;
        await item.save();

        return res.status(200).json({
            message: "Updated Item Successfully",
            item
        })
    }

    remove = async(req, res) => {
        const id = req.params.id;

        const item = await Item.findByIdAndDelete(id);
        if(!item) {
            return res.status(404).json({
                message: "Failed Delete"
            })
        }

        return res.status(204).json()
    }
}

module.exports = new ItemController()